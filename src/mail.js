async function sendVerificationEmail(user) {
  const link = process.env.APP_URL + '/verify/' + user.verificationToken;

  if (!process.env.BREVO_API_KEY) {
    console.log('verification link:', link);
    return;
  }

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      sender: { email: process.env.MAIL_FROM },
      to: [{ email: user.email, name: user.name }],
      subject: 'Confirm your e-mail',
      textContent: 'Hello ' + user.name + ',\n\nPlease confirm your e-mail by opening this link:\n' + link + '\n',
    }),
  });

  if (!res.ok) {
    throw new Error('Brevo error ' + res.status + ': ' + (await res.text()));
  }
}

module.exports = { sendVerificationEmail };
