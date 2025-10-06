
import { GoogleGenAI, Type } from "@google/genai";
import { ProblemDefinition, Question, ProblemTypeId } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    question: { type: Type.STRING },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    correctAnswerIndex: { type: Type.INTEGER },
    explanation: { type: Type.STRING },
    keyTakeaway: { type: Type.STRING },
  },
  required: ['question', 'options', 'correctAnswerIndex', 'explanation', 'keyTakeaway'],
};

export const generateQuestion = async (problemType: ProblemDefinition): Promise<Question> => {
  let specificRules = '';
  if (problemType.id === ProblemTypeId.BROADCAST_ADDRESS) {
      specificRules = `
    SPECIAL INSTRUCTION FOR THIS PROBLEM TYPE:
    The "explanation" field in your JSON response MUST be exceptionally detailed and well-structured. It must demonstrate how to arrive at the correct solution by clearly explaining TWO distinct methods:

    Method 1: Using the Wildcard Mask
    - Step 1: Explain how to calculate the wildcard mask from the subnet mask.
    - Step 2: Explain the bitwise OR operation between the IP address and the wildcard mask.
    - Step 3: Show the calculation (binary is helpful) and the final result.

    Method 2: Setting Host Bits to 1
    - Step 1: Explain how to find the network address first.
    - Step 2: Explain how to determine the number of host bits from the CIDR/subnet mask.
    - Step 3: Take the network address, show how to flip the host bits to '1', and present the final broadcast address.

    Format the explanation for readability, using titles for each method and numbered steps.
      `;
  } else if (problemType.id === ProblemTypeId.NETWORK_ADDRESS) {
      specificRules = `
    SPECIAL INSTRUCTION FOR THIS PROBLEM TYPE:
    The "explanation" field in your JSON response MUST be exceptionally detailed and well-structured. It must demonstrate how to arrive at the correct solution by clearly explaining TWO distinct methods:

    Method 1: Bitwise AND Operation
    - Step 1: Explain the bitwise AND operation between the IP address and the subnet mask.
    - Step 2: Show the calculation for any non-trivial octets in binary.
    - Step 3: Present the final network address.

    Method 2: Setting Host Bits to 0
    - Step 1: Explain how to determine the number of host bits from the CIDR/subnet mask.
    - Step 2: Take the given IP address, show its binary representation for the relevant octets.
    - Step 3: Explain and show how to flip just the host bits to '0' to get the network address.
    - Step 4: Present the final network address.

    Format the explanation for readability, using titles for each method and numbered steps.
      `;
  }

  const prompt = `
    You are an expert AI instructional designer for university-level IPv4 networking courses.
    Your task is to generate a unique, multiple-choice practice question.

    Problem Type: "${problemType.title}"
    Description: ${problemType.description}
    Reference Example: ${problemType.reviewContent.example}

    RULES:
    1. Generate a new question based on the provided problem type.
    2. The numerical values (IP addresses, CIDR, host counts) MUST be different from the reference example and plausible for a real-world scenario.
    3. The question must have exactly 4 multiple-choice options.
    4. One option must be the correct answer. The other three options must be plausible distractors that target common student mistakes. For example, off-by-one errors, using network vs broadcast address, or miscalculating the number of hosts.
    5. Your entire response MUST be a single JSON object that strictly conforms to the provided schema. Do not output any text before or after the JSON object.
    ${specificRules}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonText = response.text.trim();
    const parsedJson = JSON.parse(jsonText);

    // Basic validation
    if (
      !parsedJson.question ||
      !Array.isArray(parsedJson.options) ||
      parsedJson.options.length !== 4 ||
      typeof parsedJson.correctAnswerIndex !== 'number' ||
      !parsedJson.explanation ||
      !parsedJson.keyTakeaway
    ) {
      throw new Error("Generated JSON does not match the required schema.");
    }
    
    return parsedJson as Question;

  } catch (error) {
    console.error("Error generating question from Gemini API:", error);
    throw new Error("Failed to generate a new question. Please try again.");
  }
};
