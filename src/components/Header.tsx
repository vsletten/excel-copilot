import React from 'react';
import styled from 'styled-components';
import { AppState } from '../types';

interface HeaderProps {
  appState: AppState;
  updateAppState: (updates: Partial<AppState>) => void;
}

const HeaderContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  margin: 8px 8px 0 8px;
  border-radius: 8px 8px 0 0;
`;

const LeftSection = styled.div`
  display: flex;
  align-items: center;
`;

const CopilotIcon = styled.div`
  width: 32px;
  height: 32px;
  background: linear-gradient(45deg, #0078d4, #106ebe);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  color: white;
  font-weight: bold;
  font-size: 14px;
  box-shadow: 0 2px 8px rgba(0, 120, 212, 0.3);
`;

const Title = styled.div`
  font-size: 16px;
  font-weight: 600;
  color: #323130;
  margin-right: 16px;
`;

const Subtitle = styled.div`
  font-size: 12px;
  color: #605e5c;
  font-weight: normal;
`;

const RightSection = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const StatusIndicator = styled.div<{ isConnected: boolean }>`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${props => props.isConnected ? '#107c10' : '#d13438'};
  margin-right: 4px;
`;

const StatusText = styled.span`
  font-size: 12px;
  color: #605e5c;
`;

const ConnectionButton = styled.button`
  background: transparent;
  border: 1px solid #8a8886;
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 11px;
  color: #323130;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: #f3f2f1;
    border-color: #323130;
  }

  &:active {
    background: #edebe9;
  }
`;

export const Header: React.FC<HeaderProps> = ({ appState, updateAppState }) => {
  const connectedProviders = appState.cloudProviders.filter(p => p.isConnected);
  const isExcelConnected = appState.excelContext.workbook !== null;

  const handleRefreshConnection = async () => {
    updateAppState({ isLoading: true });

    try {
      // Simulate checking Excel connection
      await Excel.run(async (context) => {
        const workbook = context.workbook;
        const worksheet = workbook.worksheets.getActiveWorksheet();
        await context.sync();

        updateAppState({
          isLoading: false,
          excelContext: {
            ...appState.excelContext,
            workbook,
            worksheet
          }
        });
      });
    } catch (error) {
      console.error('Failed to refresh Excel connection:', error);
      updateAppState({ isLoading: false });
    }
  };

  return (
    <HeaderContainer>
      <LeftSection>
        <CopilotIcon>✨</CopilotIcon>
        <div>
          <Title>Excel Copilot</Title>
          <Subtitle>
            {connectedProviders.length > 0
              ? `Connected to ${connectedProviders.map(p => p.name).join(', ')}`
              : 'No cloud services connected'
            }
          </Subtitle>
        </div>
      </LeftSection>
      <RightSection>
        <StatusIndicator isConnected={isExcelConnected} />
        <StatusText>
          {isExcelConnected ? 'Excel Connected' : 'Excel Disconnected'}
        </StatusText>
        <ConnectionButton onClick={handleRefreshConnection} disabled={appState.isLoading}>
          {appState.isLoading ? '⟳' : '🔄'} Refresh
        </ConnectionButton>
      </RightSection>
    </HeaderContainer>
  );
};