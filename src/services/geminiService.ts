export const generateBlogContent = async (title: string, category: string) => {
  try {
    const prompt = `Write a professional blog post body for a post titled "${title}" in the category "${category}". 
    The writing style should be modern, engaging, and professional. 
    Use markdown for formatting. 
    Focus on being concise but informative. 
    Do not include the title in the response.`;

    const response = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        systemInstruction: "You are an expert copywriter and blog editor.",
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate blog content');
    }
    const data = await response.json();
    return data.text || '';
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};

export const generateProjectDescription = async (projectName: string, techStack: string) => {
  try {
    const prompt = `Write a compelling and technical description for a project named "${projectName}" built with ${techStack}. 
    Highlight key features, technical challenges overcome, and the overall impact of the project. 
    Use a professional and enthusiastic tone. 
    Keep it within 3-4 paragraphs.`;

    const response = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        systemInstruction: "You are a professional software engineer and product manager.",
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate project description');
    }
    const data = await response.json();
    return data.text || '';
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};

export const generateTestimonial = async (clientName: string, serviceTitle: string) => {
  try {
    const prompt = `Generate a realistic and professional client testimonial for a developer named Alok Kumar Gupta. 
    The client name is "${clientName}" and they hired him for "${serviceTitle}". 
    The testimonial should sound authentic, highlighting professionalism, technical skill, and timely delivery. 
    Keep it concise (2-3 sentences).`;

    const response = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        systemInstruction: "You are a client testimonial writer.",
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate testimonial');
    }
    const data = await response.json();
    return data.text || '';
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};
