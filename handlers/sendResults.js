const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, GetCommand } = require("@aws-sdk/lib-dynamodb");
const nodemailer = require("nodemailer");

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

module.exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Credentials": true,
  };

  try {
    const { id } = event.pathParameters;
    
    // Parse the target email sent from the frontend
    const body = JSON.parse(event.body || "{}");
    const targetEmail = body.email;

    if (!targetEmail) {
      return { 
        statusCode: 400, 
        headers, 
        body: JSON.stringify({ error: "Recipient email is required" }) 
      };
    }

    const { Item } = await docClient.send(new GetCommand({
      TableName: process.env.POLLS_TABLE,
      Key: { pollId: id }
    }));

    if (!Item) {
      return { 
        statusCode: 404, 
        headers, 
        body: JSON.stringify({ error: "Poll not found" }) 
      };
    }

    // Format the results for the email
    const totalVotes = Item.options.reduce((sum, opt) => sum + opt.votes, 0);
    const optionsSummary = Item.options.map(o => `• ${o.text}: ${o.votes} votes`).join("\n");
    
    const emailBody = `
Results for Poll: ${Item.question}
----------------------------------
${optionsSummary}

Total Votes Cast: ${totalVotes}
----------------------------------
Thank you for using the Poll System.
    `;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: 465,
  secure: true, // Required for 465
  auth: { 
    user: process.env.SMTP_USER, 
    pass: process.env.SMTP_PASS 
  },
  // This part is crucial for AWS WorkMail/SES
  tls: {
    rejectUnauthorized: false 
  }
});

    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: targetEmail, // Dynamic recipient from the frontend
      subject: `Poll Results: ${Item.question}`,
      text: emailBody,
    });

    return { 
      statusCode: 200, 
      headers, 
      body: JSON.stringify({ message: `Results successfully sent to ${targetEmail}` }) 
    };
  } catch (err) {
    return { 
      statusCode: 500, 
      headers, 
      body: JSON.stringify({ error: err.message }) 
    };
  }
};