const prisma = require('../../utils/prisma');
const AppError = require('../../utils/AppError');

function mapInventoryToDto(item) {
  return {
    id: item.id,
    name: item.name,
    quantity: item.quantity,
    condition: item.condition,
    roomNumber: item.room ? item.room.roomNumber : null,
  };
}

async function getAllInventory() {
  const items = await prisma.inventoryItem.findMany({
    include: { room: true },
  });
  return items.map(mapInventoryToDto);
}

async function getInventoryByRoom(roomId) {
  const items = await prisma.inventoryItem.findMany({
    where: { roomId: parseInt(roomId) },
    include: { room: true },
  });
  return items.map(mapInventoryToDto);
}

async function addInventoryItem(data) {
  const room = await prisma.room.findUnique({
    where: { roomNumber: data.roomNumber },
  });

  if (!room) {
    throw new AppError(`Room not found: ${data.roomNumber}`, 404);
  }

  const item = await prisma.inventoryItem.create({
    data: {
      name: data.name,
      quantity: parseInt(data.quantity),
      condition: data.condition,
      roomId: room.id,
    },
    include: { room: true },
  });

  return mapInventoryToDto(item);
}

async function updateInventoryItem(id, data) {
  const itemId = parseInt(id);
  const existing = await prisma.inventoryItem.findUnique({
    where: { id: itemId },
  });

  if (!existing) {
    throw new AppError(`Inventory item not found with id: ${id}`, 404);
  }

  const item = await prisma.inventoryItem.update({
    where: { id: itemId },
    data: {
      name: data.name,
      quantity: parseInt(data.quantity),
      condition: data.condition,
    },
    include: { room: true },
  });

  return mapInventoryToDto(item);
}

async function deleteInventoryItem(id) {
  const itemId = parseInt(id);
  const existing = await prisma.inventoryItem.findUnique({
    where: { id: itemId },
  });

  if (!existing) {
    throw new AppError(`Inventory item not found with id: ${id}`, 404);
  }

  await prisma.inventoryItem.delete({
    where: { id: itemId },
  });
}

module.exports = {
  getAllInventory,
  getInventoryByRoom,
  addInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
};
