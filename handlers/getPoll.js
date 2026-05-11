const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, GetCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

module.exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Credentials": true,
  };

  try {
    const { id } = event.pathParameters;
    const { Item } = await docClient.send(new GetCommand({
      TableName: process.env.POLLS_TABLE,
      Key: { pollId: id }
    }));

    if (!Item) {
      return { statusCode: 404, headers, body: JSON.stringify({ error: "Not found" }) };
    }

    return { statusCode: 200, headers, body: JSON.stringify(Item) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};