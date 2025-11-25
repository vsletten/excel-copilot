import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { AppState, ChatMessage } from '../types';
import { ClaudeService } from '../services/ClaudeService';

interface ChatInterfaceProps {
  appState: AppState;
  addChatMessage: (message: ChatMessage) => void;
  updateAppState: (updates: Partial<AppState>) => void;
}

const ChatContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: white;
`;

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 3px;

    &:hover {
      background: #a8a8a8;
    }
  }
`;

const MessageBubble = styled.div<{ sender: 'user' | 'assistant' }>`
  display: flex;
  flex-direction: ${props => props.sender === 'user' ? 'row-reverse' : 'row'};
  align-items: flex-start;
  gap: 12px;
  max-width: 85%;
  align-self: ${props => props.sender === 'user' ? 'flex-end' : 'flex-start'};
`;

const Avatar = styled.div<{ sender: 'user' | 'assistant' }>`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: bold;
  color: white;
  background: ${props => props.sender === 'user'
    ? 'linear-gradient(45deg, #ff6b6b, #ee5a24)'
    : 'linear-gradient(45deg, #0078d4, #106ebe)'
  };
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  flex-shrink: 0;
`;

const MessageContent = styled.div<{ sender: 'user' | 'assistant'; isThinking?: boolean }>`
  background: ${props => {
    if (props.isThinking) return 'rgba(0, 120, 212, 0.1)';
    return props.sender === 'user'
      ? 'linear-gradient(45deg, #0078d4, #106ebe)'
      : '#f8f9fa';
  }};
  color: ${props => {
    if (props.isThinking) return '#0078d4';
    return props.sender === 'user' ? 'white' : '#323130';
  }};
  padding: 12px 16px;
  border-radius: 16px;
  border-bottom-${props => props.sender === 'user' ? 'right' : 'left'}-radius: 4px;
  font-size: 14px;
  line-height: 1.4;
  word-wrap: break-word;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: relative;

  ${props => props.isThinking && `
    &::before {
      content: '';
      position: absolute;
      left: 16px;
      top: 50%;
      transform: translateY(-50%);
      width: 8px;
      height: 8px;
      background: #0078d4;
      border-radius: 50%;
      animation: thinking 1.4s ease-in-out infinite;
    }

    &::after {
      content: '';
      position: absolute;
      left: 28px;
      top: 50%;
      transform: translateY(-50%);
      width: 6px;
      height: 6px;
      background: #0078d4;
      border-radius: 50%;
      animation: thinking 1.4s ease-in-out infinite 0.2s;
    }

    @keyframes thinking {
      0%, 80%, 100% {
        opacity: 0.3;
        transform: translateY(-50%) scale(0.8);
      }
      40% {
        opacity: 1;
        transform: translateY(-50%) scale(1);
      }
    }
  `}
`;

const InputContainer = styled.div`
  padding: 16px 20px;
  border-top: 1px solid #e1dfdd;
  background: white;
`;

const InputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  background: #f8f9fa;
  border: 2px solid #e1dfdd;
  border-radius: 24px;
  overflow: hidden;
  transition: all 0.2s ease;

  &:focus-within {
    border-color: #0078d4;
    box-shadow: 0 0 0 2px rgba(0, 120, 212, 0.2);
  }
`;

const MessageInput = styled.textarea`
  flex: 1;
  border: none;
  outline: none;
  padding: 12px 16px;
  font-size: 14px;
  font-family: inherit;
  background: transparent;
  resize: none;
  max-height: 120px;
  min-height: 20px;

  &::placeholder {
    color: #605e5c;
  }
`;

const SendButton = styled.button<{ disabled: boolean }>`
  background: ${props => props.disabled ? '#c8c6c4' : 'linear-gradient(45deg, #0078d4, #106ebe)'};
  border: none;
  color: white;
  padding: 10px;
  margin: 4px;
  border-radius: 50%;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;

  &:hover:not(:disabled) {
    transform: scale(1.05);
    box-shadow: 0 2px 8px rgba(0, 120, 212, 0.3);
  }

  &:active:not(:disabled) {
    transform: scale(0.95);
  }
`;

const SuggestionChips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
`;

const SuggestionChip = styled.button`
  background: rgba(0, 120, 212, 0.1);
  border: 1px solid rgba(0, 120, 212, 0.3);
  border-radius: 16px;
  padding: 6px 12px;
  font-size: 12px;
  color: #0078d4;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(0, 120, 212, 0.2);
    border-color: rgba(0, 120, 212, 0.5);
  }
`;

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  appState,
  addChatMessage,
  updateAppState
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const claudeService = new ClaudeService();

  const suggestions = [
    'Analyze my data',
    'Create a chart',
    'Generate a formula',
    'Summarize this worksheet',
    'Find patterns in my data'
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [appState.chatMessages]);

  const handleSendMessage = async (text: string = inputValue) => {
    if (!text.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: text.trim(),
      sender: 'user',
      timestamp: new Date()
    };

    addChatMessage(userMessage);
    setInputValue('');
    setIsLoading(true);

    // Add thinking message
    const thinkingMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      text: 'Thinking...',
      sender: 'assistant',
      timestamp: new Date(),
      isThinking: true
    };

    addChatMessage(thinkingMessage);

    try {
      // Get Excel context
      let excelContext = '';
      if (Office.context && Office.context.document) {
        try {
          await Excel.run(async (context) => {
            const worksheet = context.workbook.worksheets.getActiveWorksheet();
            const range = context.workbook.getSelectedRange();

            worksheet.load(['name']);
            range.load(['address', 'values']);

            await context.sync();

            excelContext = `Current worksheet: ${worksheet.name}. Selected range: ${range.address}. `;

            if (range.values && range.values.length > 0) {
              const sampleData = range.values.slice(0, 3).map(row => row.slice(0, 5));
              excelContext += `Sample data: ${JSON.stringify(sampleData)}`;
            }
          });
        } catch (error) {
          console.log('Could not get Excel context:', error);
        }
      }

      const response = await claudeService.sendMessage(text, excelContext);

      // Remove thinking message and add response
      updateAppState({
        chatMessages: appState.chatMessages.filter(msg => !msg.isThinking)
      });

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 2).toString(),
        text: response.message,
        sender: 'assistant',
        timestamp: new Date()
      };

      addChatMessage(assistantMessage);

      // Execute any Excel actions suggested by Claude
      if (response.actions) {
        await executeExcelActions(response.actions);
      }

    } catch (error) {
      console.error('Error sending message to Claude:', error);

      // Remove thinking message and add error response
      updateAppState({
        chatMessages: appState.chatMessages.filter(msg => !msg.isThinking)
      });

      const errorMessage: ChatMessage = {
        id: (Date.now() + 2).toString(),
        text: 'I apologize, but I encountered an error processing your request. Please check your ANTHROPIC_API_KEY environment variable and try again.',
        sender: 'assistant',
        timestamp: new Date()
      };

      addChatMessage(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const executeExcelActions = async (actions: any[]) => {
    for (const action of actions) {
      try {
        switch (action.type) {
          case 'insert_data':
            await Excel.run(async (context) => {
              const range = context.workbook.getSelectedRange();
              range.values = action.payload.values;
              await context.sync();
            });
            break;
          case 'create_formula':
            await Excel.run(async (context) => {
              const range = context.workbook.getSelectedRange();
              range.formulas = [[action.payload.formula]];
              await context.sync();
            });
            break;
          // Add more action types as needed
        }
      } catch (error) {
        console.error('Error executing Excel action:', error);
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);

    // Auto-resize textarea
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
  };

  return (
    <ChatContainer>
      <MessagesContainer>
        {appState.chatMessages.map((message) => (
          <MessageBubble key={message.id} sender={message.sender}>
            <Avatar sender={message.sender}>
              {message.sender === 'user' ? '👤' : '✨'}
            </Avatar>
            <MessageContent sender={message.sender} isThinking={message.isThinking}>
              {message.isThinking ? (
                <span style={{ paddingLeft: '40px' }}>Thinking...</span>
              ) : (
                message.text
              )}
            </MessageContent>
          </MessageBubble>
        ))}
        <div ref={messagesEndRef} />
      </MessagesContainer>

      <InputContainer>
        <InputWrapper>
          <MessageInput
            value={inputValue}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything about your Excel data..."
            disabled={isLoading}
          />
          <SendButton
            onClick={() => handleSendMessage()}
            disabled={!inputValue.trim() || isLoading}
          >
            {isLoading ? '⟳' : '→'}
          </SendButton>
        </InputWrapper>

        <SuggestionChips>
          {suggestions.map((suggestion, index) => (
            <SuggestionChip
              key={index}
              onClick={() => handleSendMessage(suggestion)}
              disabled={isLoading}
            >
              {suggestion}
            </SuggestionChip>
          ))}
        </SuggestionChips>
      </InputContainer>
    </ChatContainer>
  );
};