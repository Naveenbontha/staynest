const cloudinary = require('cloudinary').v2;

// 1. Configure Cloudinary
cloudinary.config({
  cloud_name: 'rpnuyfm3',
  api_key: '315468485448189',
  api_secret: 'AaGsGA7trPCGi8w8Ok08I6QFATw'
});

async function run() {
  try {
    const sampleImageUrl = 'https://res.cloudinary.com/demo/image/upload/dog.jpg';
    console.log('Uploading sample image...');
    
    // 2. Upload the image
    const uploadResult = await cloudinary.uploader.upload(sampleImageUrl);
    console.log('Upload successful!');
    console.log('Secure URL:', uploadResult.secure_url);
    console.log('Public ID:', uploadResult.public_id);
    
    // 3. Get image details
    console.log('\n--- Image Metadata ---');
    console.log('Width:', uploadResult.width);
    console.log('Height:', uploadResult.height);
    console.log('Format:', uploadResult.format);
    console.log('File Size (bytes):', uploadResult.bytes);
    
    // 4. Transform the image
    const transformedUrl = cloudinary.url(uploadResult.public_id, {
      secure: true,
      // f_auto: Automatically delivers the most optimized format (e.g. WebP/AVIF) depending on user's browser
      fetch_format: 'auto',
      // q_auto: Automatically optimizes the image's quality level to balance visual details and small file size
      quality: 'auto'
    });
    
    console.log('\nDone! Click link below to see optimized version of the image. Check the size and the format.');
    console.log(transformedUrl);
    
  } catch (error) {
    console.error('Error during onboarding script execution:', error);
  }
}

run();
