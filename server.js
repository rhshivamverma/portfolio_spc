const express = require('express');
const path = require('path');

const app = express();
const port = 3000;

// Meta WhatsApp Cloud API Credentials
const WHATSAPP_TOKEN = 'EAARcchEXFq0BTJUZAIHEexmY419CLgyjvDosoAGBqoAXeDrj7CnXZA4spNkZAajZBZBO0niFoMpbOLboqcfAGRudFnkNUFUwApnjgJRfuTiSpPQougFGU2rOGk4NPuHL6xRjvyYbrZBhnuih72RS4IpsDsHV8IimDbVrCCxLrLjN01yCZCBc1MaZCTomsrbb1HKyZBU3rQQET0F8k8UNpb7ji2MqK8Xxt5mcVganAwlELE69iv97x2BFYGGOQCAJOuHb8EcHcIBh2vMy0mlfJtRa7';
const PHONE_NUMBER_ID = '1428686863667515'; // Copy from Meta App Dashboard -> WhatsApp -> API Setup
const RECIPIENT_NUMBER = '+919818863735';       // Country code (91) + your WhatsApp number

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'portfolio')));

// Serve the webpage
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'portfolio', 'portfolio_spc.html'));
});

// Handle form submission and forward to WhatsApp
app.post('/submit', async (req, res) => {
  const { name, phone, product, details } = req.body;
  console.log('Form data received:', req.body);

  const messageText =
    `*New SPC Website Inquiry*\n\n` +
    `*Name/Company:* ${name}\n` +
    `*Phone:* ${phone}\n` +
    `*Product:* ${product}\n` +
    `*Details:* ${details || 'N/A'}`;

  try {
    const waResponse = await fetch(
      `https://graph.facebook.com/v22.0/${PHONE_NUMBER_ID}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: RECIPIENT_NUMBER,
          type: 'text',
          text: {
            body: messageText
          }
        })
      }
    );

    const waData = await waResponse.json();

    if (!waResponse.ok) {
      console.error('WhatsApp API Error:', waData);
      return res.status(500).send('Inquiry saved, but WhatsApp notification failed.');
    }

    console.log('WhatsApp message sent:', waData);
    res.status(200).send(`Thank you, ${name}! Your inquiry for "${product}" has been sent to our WhatsApp.`);
  } catch (error) {
    console.error('Server Error:', error);
    res.status(500).send('Server error while sending inquiry.');
  }
});

app.listen(port, () => console.log(`Server is running on port ${port}`));