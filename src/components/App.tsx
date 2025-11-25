import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { ChatInterface } from './ChatInterface';
import { FileExplorer } from './FileExplorer';
import { SettingsPanel } from './SettingsPanel';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { AppState, CloudProvider, ChatMessage } from '../types';

const AppContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  color: #323130;
`;

const MainContent = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

const ContentArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background: white;
  margin: 8px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  overflow: hidden;
`;

const CopilotBranding = styled.div`
  position: absolute;
  bottom: 8px;
  right: 12px;
  font-size: 10px;
  color: rgba(255, 255, 255, 0.7);
  z-index: 1000;

  a {
    color: rgba(255, 255, 255, 0.9);
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
`;

export const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    isInitialized: false,
    cloudProviders: [
      {
        id: 'onedrive',
        name: 'OneDrive',
        icon: '☁️',
        isConnected: false
      },
      {
        id: 'googledrive',
        name: 'Google Drive',
        icon: '📁',
        isConnected: false
      },
      {
        id: 'dropbox',
        name: 'Dropbox',
        icon: '📦',
        isConnected: false
      }
    ],
    currentFiles: [],
    chatMessages: [
      {
        id: '1',
        text: 'Hello! I\'m your Excel AI assistant. I can help you analyze data, create formulas, generate charts, and access your cloud files. What would you like to work on today?',
        sender: 'assistant',
        timestamp: new Date()
      }
    ],
    isLoading: false,
    excelContext: {
      workbook: null,
      worksheet: null,
      selectedRange: null
    },
    currentView: 'chat'
  });

  useEffect(() => {
    const initializeOffice = async () => {
      try {
        await Office.onReady();
        setAppState(prev => ({ ...prev, isInitialized: true }));

        // Hide loading screen
        const loadingEl = document.getElementById('loading');
        const appEl = document.getElementById('app');
        if (loadingEl && appEl) {
          loadingEl.style.display = 'none';
          appEl.style.display = 'block';
        }
      } catch (error) {
        console.error('Failed to initialize Office:', error);
      }
    };

    initializeOffice();
  }, []);

  const updateAppState = (updates: Partial<AppState>) => {
    setAppState(prev => ({ ...prev, ...updates }));
  };

  const addChatMessage = (message: ChatMessage) => {
    setAppState(prev => ({
      ...prev,
      chatMessages: [...prev.chatMessages, message]
    }));
  };

  const renderContent = () => {
    switch (appState.currentView) {
      case 'files':
        return <FileExplorer appState={appState} updateAppState={updateAppState} />;
      case 'settings':
        return <SettingsPanel appState={appState} updateAppState={updateAppState} />;
      default:
        return <ChatInterface appState={appState} addChatMessage={addChatMessage} updateAppState={updateAppState} />;
    }
  };

  if (!appState.isInitialized) {
    return null; // Loading screen is handled by HTML
  }

  return (
    <AppContainer>
      <Header appState={appState} updateAppState={updateAppState} />
      <MainContent>
        <Sidebar appState={appState} updateAppState={updateAppState} />
        <ContentArea>
          {renderContent()}
        </ContentArea>
      </MainContent>
      <CopilotBranding>
        Inspired by Microsoft Copilot | Personal use only |
        <a href="https://claude.ai" target="_blank" rel="noopener noreferrer">Powered by Claude</a>
      </CopilotBranding>
    </AppContainer>
  );
};