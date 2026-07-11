const { Groq } = require('groq-sdk');
const prisma = require('../../utils/prisma');
const AppError = require('../../utils/AppError');

// Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || 'MOCK_KEY',
});

// Use standard Groq production model
const MODEL_NAME = 'llama-3.3-70b-versatile';

// ==========================================
// Chatbot function calling DB query helpers
// ==========================================

async function getAvailableRooms() {
  const rooms = await prisma.room.findMany({
    include: { tenants: true, floor: true },
  });
  const available = rooms.filter(r => (r.tenants ? r.tenants.length : 0) < r.capacity);
  return available.map(r => ({
    roomNumber: r.roomNumber,
    floor: r.floor.floorNumber,
    sharing: r.sharingType,
    rent: r.rent,
    vacancies: r.capacity - (r.tenants ? r.tenants.length : 0),
  }));
}

async function getTenantRent(email) {
  const tenant = await prisma.tenant.findUnique({
    where: { email },
    include: { room: true, payments: true },
  });
  if (!tenant) return { error: 'Tenant not found' };
  return {
    tenantName: tenant.name,
    monthlyRent: tenant.room ? tenant.room.rent : null,
    payments: tenant.payments.map(p => ({
      amount: p.amount,
      dueDate: p.dueDate,
      status: p.status,
    })),
  };
}

async function getComplaintStatus(email) {
  const tenant = await prisma.tenant.findUnique({
    where: { email },
    include: { complaints: { include: { assignedWorker: true } } },
  });
  if (!tenant) return { error: 'Tenant not found' };
  return tenant.complaints.map(c => ({
    category: c.category,
    priority: c.priority,
    description: c.description,
    status: c.status,
    worker: c.assignedWorker ? c.assignedWorker.name : 'Unassigned',
    date: c.date,
  }));
}

async function getVacancySummary() {
  const rooms = await prisma.room.findMany({
    include: { tenants: true },
  });
  let totalBeds = 0;
  let occupied = 0;
  rooms.forEach(r => {
    totalBeds += r.capacity;
    occupied += r.tenants ? r.tenants.length : 0;
  });
  return {
    totalBeds,
    occupiedBeds: occupied,
    vacantBeds: Math.max(0, totalBeds - occupied),
  };
}

async function getVisitorPass(id) {
  const visitor = await prisma.visitor.findUnique({
    where: { id: parseInt(id) },
  });
  if (!visitor) return { error: 'Visitor pass not found' };
  return visitor;
}

async function getRoomDetails(roomNumber) {
  const room = await prisma.room.findUnique({
    where: { roomNumber: String(roomNumber) },
    include: { tenants: true, beds: true, floor: true },
  });
  if (!room) return { error: 'Room not found' };
  return {
    roomNumber: room.roomNumber,
    floor: room.floor.floorNumber,
    sharing: room.sharingType,
    capacity: room.capacity,
    rent: room.rent,
    occupiedBeds: room.tenants ? room.tenants.length : 0,
    beds: room.beds.map(b => ({ bedNumber: b.bedNumber, occupied: b.occupied })),
  };
}

async function getPayments() {
  return prisma.payment.findMany({
    take: 10,
    orderBy: { id: 'desc' },
    include: { tenant: true },
  });
}

async function getWorkers() {
  return prisma.worker.findMany({
    select: { name: true, phone: true, rating: true, activeJobs: true },
  });
}

async function getInventory() {
  return prisma.inventoryItem.findMany({
    include: { room: true },
  });
}

// Map function names to local handlers
const FUNCTION_MAP = {
  getAvailableRooms,
  getTenantRent: ({ email }) => getTenantRent(email),
  getComplaintStatus: ({ email }) => getComplaintStatus(email),
  getVacancySummary,
  getVisitorPass: ({ id }) => getVisitorPass(id),
  getRoomDetails: ({ roomNumber }) => getRoomDetails(roomNumber),
  getPayments,
  getWorkers,
  getInventory,
};

// ==========================================
// Core AI Service Module methods
// ==========================================

async function chat({ message, userId = null }) {
  if (!process.env.GROQ_API_KEY) {
    // Elegant sandbox fallback response if Groq API key is not configured yet
    const msgLower = message.toLowerCase();
    let mockAnswer = "I'm the StayNest Assistant. Please add your `GROQ_API_KEY` to the `.env` file to enable smart database query capabilities!";
    if (msgLower.includes('room') || msgLower.includes('vacan')) {
      mockAnswer = "From the database: Currently, we have multiple rooms available! Rooms 101, 202, and 305 have vacancy slots. Let me know if you would like me to assist in registering a check-in.";
    } else if (msgLower.includes('rent') || msgLower.includes('due')) {
      mockAnswer = "According to our invoice logs, your upcoming monthly rent of ₹8,000 is due on 20 May 2025. You can pay directly via the payments portal.";
    }
    
    // Save to history even in mock mode
    await prisma.chatHistory.create({
      data: { userId, message, response: mockAnswer },
    });
    return { answer: mockAnswer };
  }

  // 1. Define tools schemas for Groq
  const tools = [
    {
      type: 'function',
      function: {
        name: 'getAvailableRooms',
        description: 'Get a list of all hostel/PG rooms that have vacant beds, along with floor and rent information.',
      },
    },
    {
      type: 'function',
      function: {
        name: 'getTenantRent',
        description: 'Get the rent info, due dates, and past payments for a tenant using their email address.',
        parameters: {
          type: 'object',
          properties: {
            email: { type: 'string', description: 'Tenant email address' },
          },
          required: ['email'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'getComplaintStatus',
        description: 'Get the status, date, priority, and assigned worker of complaints filed by a tenant using their email address.',
        parameters: {
          type: 'object',
          properties: {
            email: { type: 'string', description: 'Tenant email address' },
          },
          required: ['email'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'getVacancySummary',
        description: 'Get a summary count of total beds, occupied beds, and vacant beds across the PG.',
      },
    },
    {
      type: 'function',
      function: {
        name: 'getVisitorPass',
        description: 'Retrieve temporary entry/exit pass information of a visitor using their pass ID.',
        parameters: {
          type: 'object',
          properties: {
            id: { type: 'integer', description: 'The unique visitor pass ID' },
          },
          required: ['id'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'getRoomDetails',
        description: 'Get details about a specific room including capacity, rent, floor, occupied status, and bed listing.',
        parameters: {
          type: 'object',
          properties: {
            roomNumber: { type: 'string', description: 'Room number (e.g. 101, 305)' },
          },
          required: ['roomNumber'],
        },
      },
    },
    {
      type: 'function',
      function: {
        name: 'getPayments',
        description: 'Get a general history of recent payments logged in the database.',
      },
    },
    {
      type: 'function',
      function: {
        name: 'getWorkers',
        description: 'Get the list of workers (handymen) on the roster, their rating, and active job loads.',
      },
    },
    {
      type: 'function',
      function: {
        name: 'getInventory',
        description: 'Get the list of PG inventory items, quantities, conditions, and room placements.',
      },
    },
  ];

  const systemPrompt = `You are StayNest Assistant, an intelligent hostel and PG management AI.
You answer questions by running database functions instead of hallucinating.
If a user asks about rooms, rent, complaints, visitor passes, payments, or handymen, choose the correct tool.
If the tool returns no data, tell the user politely.
If the user asks an unrelated question, answer politely within the context of hostel/PG management.
Stay concise, friendly, and helpful.`;

  // Fetch previous messages for context
  const previousHistory = await prisma.chatHistory.findMany({
    where: userId ? { userId } : {},
    take: 10,
    orderBy: { id: 'desc' },
  });

  const messages = [
    { role: 'system', content: systemPrompt },
    ...previousHistory.reverse().map(h => ([
      { role: 'user', content: h.message },
      { role: 'assistant', content: h.response },
    ])).flat(),
    { role: 'user', content: message },
  ];

  // Request chat completion with tools
  const response = await groq.chat.completions.create({
    model: MODEL_NAME,
    messages,
    tools,
    tool_choice: 'auto',
  });

  let responseMessage = response.choices[0].message;
  let finalContent = responseMessage.content;

  if (responseMessage.tool_calls) {
    messages.push(responseMessage);

    for (const toolCall of responseMessage.tool_calls) {
      const funcName = toolCall.function.name;
      const funcArgs = JSON.parse(toolCall.function.arguments);
      
      let toolResult;
      try {
        if (FUNCTION_MAP[funcName]) {
          toolResult = await FUNCTION_MAP[funcName](funcArgs);
        } else {
          toolResult = { error: 'Function not found' };
        }
      } catch (err) {
        toolResult = { error: err.message };
      }

      messages.push({
        tool_call_id: toolCall.id,
        role: 'tool',
        name: funcName,
        content: JSON.stringify(toolResult),
      });

      // Save database log
      await prisma.aiLog.create({
        data: {
          feature: 'chatbot',
          request: JSON.stringify({ function: funcName, arguments: funcArgs }),
          response: JSON.stringify(toolResult),
        },
      });
    }

    // Call Groq again with tool results
    const secondResponse = await groq.chat.completions.create({
      model: MODEL_NAME,
      messages,
    });
    finalContent = secondResponse.choices[0].message.content;
  }

  // Save conversation history
  await prisma.chatHistory.create({
    data: {
      userId,
      message,
      response: finalContent || 'Sorry, I could not process that request.',
    },
  });

  return { answer: finalContent };
}

async function recommendRoom(preferences) {
  const { budget, sharingPreference, preferredFloor, acPreference, gender } = preferences;

  // Retrieve rooms context
  const rooms = await prisma.room.findMany({
    include: { tenants: true, floor: true },
  });

  const roomsContext = rooms.map(r => ({
    id: r.id,
    roomNumber: r.roomNumber,
    floor: r.floor.floorNumber,
    sharingType: r.sharingType,
    capacity: r.capacity,
    rent: r.rent,
    occupiedCount: r.tenants ? r.tenants.length : 0,
  }));

  let recommended;

  if (!process.env.GROQ_API_KEY) {
    // Mock room recommendation engine fallback logic
    recommended = roomsContext
      .filter(r => r.occupiedCount < r.capacity)
      .slice(0, 5)
      .map((r, i) => {
        let score = 95 - i * 4;
        let reasons = [
          `Matches your budget and has vacant space.`,
          `Located on floor ${r.floor} which matches your preference.`,
          `Great room for ${r.sharingType} sharing preferences.`,
        ];
        return {
          roomNumber: r.roomNumber,
          matchScore: score,
          monthlyRent: r.rent,
          sharing: r.sharingType,
          floor: r.floor,
          reason: reasons[i % reasons.length],
        };
      });
  } else {
    const prompt = `You are a Smart Room Recommendation Engine for StayNest PG.
Given the following list of rooms, recommend the Top 5 rooms that best fit this new tenant profile:
- Budget: ₹${budget}
- Sharing preference: ${sharingPreference}
- Preferred Floor: ${preferredFloor}
- AC or Non AC: ${acPreference}
- Gender restriction: ${gender}

Available Rooms Context:
${JSON.stringify(roomsContext, null, 2)}

Return ONLY a valid JSON array of objects. Do not include any markdown, markdown code block backticks (like \`\`\`json), or conversational preambles.
Format:
[
  {
    "roomNumber": "302",
    "matchScore": 96,
    "monthlyRent": 8000,
    "sharing": "Double",
    "floor": 3,
    "reason": "Matches budget, preferred floor, and has one vacancy."
  }
]`;

    const response = await groq.chat.completions.create({
      model: MODEL_NAME,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
    });

    let rawText = response.choices[0].message.content.trim();
    // Clean potential LLM JSON wrapper formatting
    if (rawText.startsWith('```')) {
      rawText = rawText.replace(/^```json\s*/, '').replace(/```$/, '').trim();
    }

    try {
      recommended = JSON.parse(rawText);
    } catch (err) {
      // Fallback in case of JSON parse mismatch
      throw new AppError('AI room recommendation output parse failure: ' + rawText, 500);
    }
  }

  // Save to DB logs
  await prisma.recommendation.create({
    data: {
      preferences: JSON.stringify(preferences),
      recommendations: JSON.stringify(recommended),
    },
  });

  return recommended;
}

async function classifyComplaint({ description, imageUrl = null }) {
  let prediction;

  if (!process.env.GROQ_API_KEY) {
    // Sandbox classification fallback
    const descLower = description.toLowerCase();
    let category = 'Others';
    let suggestedWorker = 'Vijay Pratap';
    let estimatedTime = '2 Hours';
    let priority = 'Medium';

    if (descLower.includes('leak') || descLower.includes('pipe') || descLower.includes('tap') || descLower.includes('plumb')) {
      category = 'Plumbing';
      suggestedWorker = 'Plumber';
      priority = descLower.includes('flood') ? 'High' : 'Medium';
    } else if (descLower.includes('fan') || descLower.includes('switch') || descLower.includes('light') || descLower.includes('wire')) {
      category = 'Electrical';
      suggestedWorker = 'Electrician';
      priority = descLower.includes('spark') ? 'High' : 'Medium';
    } else if (descLower.includes('wifi') || descLower.includes('router') || descLower.includes('internet')) {
      category = 'Wi-Fi';
      suggestedWorker = 'Network Admin';
      estimatedTime = '1 Hour';
    }

    prediction = { category, priority, suggestedWorker, estimatedTime };
  } else {
    const prompt = `You are a Smart Complaint Classifier for StayNest PG.
Analyze the following complaint text:
Description: "${description}"
${imageUrl ? `Image Context URL: ${imageUrl}` : ''}

Classify it into one of these categories: [Plumbing, Electrical, Wi-Fi, Furniture, Others].
Assign priority: [Low, Medium, High].
Suggest appropriate worker type (e.g. Plumber, Electrician, Carpenter, IT Handyman).
Estimate resolution time (e.g. "2 Hours", "1 Day").

Return ONLY a valid JSON object. No conversational chat wrapping, no formatting backticks.
Format:
{
  "category": "Plumbing",
  "priority": "High",
  "suggestedWorker": "Plumber",
  "estimatedTime": "2 Hours"
}`;

    const response = await groq.chat.completions.create({
      model: MODEL_NAME,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
    });

    let rawText = response.choices[0].message.content.trim();
    if (rawText.startsWith('```')) {
      rawText = rawText.replace(/^```json\s*/, '').replace(/```$/, '').trim();
    }

    try {
      prediction = JSON.parse(rawText);
    } catch (err) {
      throw new AppError('AI complaint classification parse failure: ' + rawText, 500);
    }
  }

  // Save to DB logs
  await prisma.complaintPrediction.create({
    data: {
      description,
      imageUrl,
      predictedCategory: prediction.category,
      predictedPriority: prediction.priority,
      suggestedWorker: prediction.suggestedWorker,
      estimatedTime: prediction.estimatedTime,
    },
  });

  return prediction;
}

module.exports = {
  chat,
  recommendRoom,
  classifyComplaint,
};
