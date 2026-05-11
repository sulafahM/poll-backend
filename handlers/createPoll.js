const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand } = require("@aws-sdk/lib-dynamodb");
const crypto = require("crypto");

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

module.exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Credentials": true,
  };

  try {
    const { question, options } = JSON.parse(event.body);
const pollId = crypto.randomUUID();    const formattedOptions = options.map(opt => ({ text: opt, votes: 0 }));

    await docClient.send(new PutCommand({
      TableName: process.env.POLLS_TABLE,
      Item: { pollId, question, options: formattedOptions, createdAt: Date.now() },
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ pollId }),
    };
  } catch (err) {
    console.error(err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message }),
    };
  }
};