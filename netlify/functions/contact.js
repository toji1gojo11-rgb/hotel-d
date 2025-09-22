const nodemailer = require('nodemailer');

exports.handler = async (event, context) => {
  // Add CORS headers for all responses
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  };

  // Handle preflight OPTIONS request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: '',
    };
  }

  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    // Parse the request body
    const { name, email, phone, message } = JSON.parse(event.body || '{}');

    // Validate required fields
    if (!name || !phone || !message) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Name, phone, and message are required' }),
      };
    }

    // Create transporter with the provided configuration
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: "arrashoussemdhaieddine19@gmail.com",
        pass: "sbxv cvel lnta cogq",
      },
    });

    // Create email content
    const emailContent = `
Nouveau message depuis le formulaire de contact du site web Downtown Hotel

Détails du contact:
- Nom & Prénom: ${name}
- Email: ${email || 'Non fourni'}
- Téléphone: ${phone}

Message:
${message}

---
Ce message a été envoyé depuis le formulaire de contact du site web.
    `.trim();

    // Email options
    const mailOptions = {
      from: '"Notification from Website" <arrashoussemdhaieddine19@gmail.com>',
      to: "reservation@hotel-downtown.com",
      subject: "Nouveau message de contact - Downtown Hotel",
      text: emailContent,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #A3855F;">Nouveau message depuis le site web Downtown Hotel</h2>
          
          <div style="background-color: #f9f9f9; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #061B2B; margin-top: 0;">Détails du contact:</h3>
            <p><strong>Nom & Prénom:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email || 'Non fourni'}</p>
            <p><strong>Téléphone:</strong> ${phone}</p>
          </div>
          
          <div style="background-color: #fff; padding: 20px; border-left: 4px solid #A3855F; margin: 20px 0;">
            <h3 style="color: #061B2B; margin-top: 0;">Message:</h3>
            <p style="white-space: pre-wrap;">${message}</p>
          </div>
          
          <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
          <p style="color: #666; font-size: 12px; text-align: center;">
            Ce message a été envoyé depuis le formulaire de contact du site web Downtown Hotel.
          </p>
        </div>
      `
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);
    
    console.log("Email sent: " + info.response);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ 
        success: true, 
        message: 'Email sent successfully',
        messageId: info.messageId 
      }),
    };

  } catch (error) {
    console.error("Error sending email:", error);
    
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ 
        success: false, 
        error: 'Failed to send email: ' + error.message 
      }),
    };
  }
};
