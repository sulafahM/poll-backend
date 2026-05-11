const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, UpdateCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

module.exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Credentials": true,
  };

  try {
    const { id } = event.pathParameters;
    const { optionIndex } = JSON.parse(event.body);

    await docClient.send(new UpdateCommand({
      TableName: process.env.POLLS_TABLE,
      Key: { pollId: id },
      UpdateExpression: `SET options[${optionIndex}].votes = options[${optionIndex}].votes + :inc`,
      ExpressionAttributeValues: { ":inc": 1 },
    }));

    return { statusCode: 200, headers, body: JSON.stringify({ message: "Voted!" }) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};