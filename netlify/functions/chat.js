exports.handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: "GROQ_API_KEY não configurada no Netlify." }),
      };
    }

    const body = JSON.parse(event.body || "{}");
    const userMessage = body.message || body.prompt || body.text || "";
    const messages = Array.isArray(body.messages)
      ? body.messages
      : [
          {
            role: "system",
            content:
              body.systemPrompt ||
              "Você é o assistente virtual da REINO IA. Responda em português de forma clara, acolhedora e objetiva.",
          },
          { role: "user", content: userMessage },
        ];

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages,
        temperature: 0.7,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({ error: data.error?.message || "Erro na API do Groq" }),
      };
    }

    const reply = data.choices?.[0]?.message?.content || "";
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        reply,
        response: reply,
        text: reply,
        message: reply,
      }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
