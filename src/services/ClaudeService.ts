import Anthropic from '@anthropic-ai/sdk';
import { AIResponse } from '../types';

export class ClaudeService {
  private anthropic: Anthropic;
  private readonly systemPrompt = `You are an expert Excel assistant integrated into a Microsoft Copilot-like interface. You help users analyze data, create formulas, generate charts, and work with Excel spreadsheets efficiently.

Key capabilities:
1. Data analysis and insights
2. Formula creation and explanation
3. Chart and visualization suggestions
4. Data formatting and organization
5. Spreadsheet automation
6. Excel function recommendations

Always provide practical, actionable advice. When suggesting formulas, explain what they do. When recommending charts, explain why they're suitable for the data.

If you suggest actions that can be performed in Excel, format your response to include actionable suggestions that the add-in can execute.

Response format:
- Provide clear, helpful explanations
- When applicable, suggest specific Excel actions
- Be concise but thorough
- Use friendly, professional tone matching Microsoft Copilot style

Current Excel context will be provided with each request.`;

  constructor() {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      console.warn('ANTHROPIC_API_KEY not found in environment variables');
      // Create a placeholder instance - errors will be handled in sendMessage
      this.anthropic = new Anthropic({ apiKey: 'placeholder' });
    } else {
      this.anthropic = new Anthropic({ apiKey });
    }
  }

  async sendMessage(userMessage: string, excelContext: string = ''): Promise<AIResponse> {
    try {
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        throw new Error('ANTHROPIC_API_KEY environment variable is not set');
      }

      const contextualMessage = excelContext
        ? `Excel Context: ${excelContext}\n\nUser Question: ${userMessage}`
        : userMessage;

      const response = await this.anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1000,
        temperature: 0.1,
        system: this.systemPrompt,
        messages: [
          {
            role: 'user',
            content: contextualMessage
          }
        ]
      });

      const messageContent = response.content[0];
      if (messageContent.type !== 'text') {
        throw new Error('Unexpected response format from Claude');
      }

      const assistantMessage = messageContent.text;

      // Parse the response for potential Excel actions
      const actions = this.parseActionsFromResponse(assistantMessage);

      return {
        message: assistantMessage,
        actions
      };

    } catch (error) {
      console.error('Error communicating with Claude:', error);

      if (error instanceof Error) {
        if (error.message.includes('ANTHROPIC_API_KEY')) {
          throw new Error('Please set your ANTHROPIC_API_KEY environment variable to use AI features.');
        }
        throw error;
      }

      throw new Error('An unexpected error occurred while communicating with Claude.');
    }
  }

  private parseActionsFromResponse(response: string): any[] {
    const actions: any[] = [];

    // Look for formula suggestions
    const formulaPattern = /formula[:\s]*=([^\n]+)/gi;
    const formulaMatches = response.match(formulaPattern);

    if (formulaMatches) {
      formulaMatches.forEach(match => {
        const formula = match.replace(/formula[:\s]*=/i, '').trim();
        actions.push({
          type: 'create_formula',
          payload: { formula }
        });
      });
    }

    // Look for data insertion suggestions
    const dataPattern = /insert[:\s]*\[([^\]]+)\]/gi;
    const dataMatches = response.match(dataPattern);

    if (dataMatches) {
      dataMatches.forEach(match => {
        try {
          const dataStr = match.replace(/insert[:\s]*\[/i, '').replace(/\]$/, '');
          const values = JSON.parse(`[${dataStr}]`);
          actions.push({
            type: 'insert_data',
            payload: { values: [values] }
          });
        } catch (error) {
          console.warn('Could not parse data insertion:', match);
        }
      });
    }

    // Look for chart suggestions
    if (response.toLowerCase().includes('chart') || response.toLowerCase().includes('graph')) {
      // Determine chart type based on context
      let chartType = 'column';
      if (response.toLowerCase().includes('line')) chartType = 'line';
      else if (response.toLowerCase().includes('pie')) chartType = 'pie';
      else if (response.toLowerCase().includes('bar')) chartType = 'bar';
      else if (response.toLowerCase().includes('scatter')) chartType = 'scatter';

      actions.push({
        type: 'create_chart',
        payload: { chartType }
      });
    }

    return actions;
  }

  async analyzeData(data: any[][], context: string = ''): Promise<string> {
    const dataDescription = this.describeData(data);
    const prompt = `Analyze this Excel data and provide insights:

Data Structure: ${dataDescription}
Context: ${context}

Please provide:
1. Key insights from the data
2. Patterns or trends you notice
3. Suggestions for analysis or visualization
4. Potential formulas that might be useful`;

    const response = await this.sendMessage(prompt);
    return response.message;
  }

  private describeData(data: any[][]): string {
    if (!data || data.length === 0) return 'No data provided';

    const rows = data.length;
    const cols = data[0]?.length || 0;
    const sampleData = data.slice(0, 3).map(row => row.slice(0, 5));

    return `${rows} rows, ${cols} columns. Sample data: ${JSON.stringify(sampleData)}`;
  }

  async suggestFormula(description: string, context: string = ''): Promise<string> {
    const prompt = `Create an Excel formula for: ${description}

Context: ${context}

Please provide:
1. The formula
2. Explanation of how it works
3. Any important notes about usage`;

    const response = await this.sendMessage(prompt);
    return response.message;
  }

  async explainFormula(formula: string): Promise<string> {
    const prompt = `Explain this Excel formula: ${formula}

Please provide:
1. What the formula does
2. How each part works
3. Example of when to use it
4. Any tips for modification`;

    const response = await this.sendMessage(prompt);
    return response.message;
  }
}