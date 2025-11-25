import React from 'react';
import styled from 'styled-components';
import { AppState } from '../types';

interface SidebarProps {
  appState: AppState;
  updateAppState: (updates: Partial<AppState>) => void;
}

const SidebarContainer = styled.div`
  width: 200px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-right: 1px solid rgba(255, 255, 255, 0.2);
  margin: 0 0 8px 8px;
  border-radius: 0 0 0 8px;
  display: flex;
  flex-direction: column;
`;

const NavSection = styled.div`
  padding: 16px 12px;
`;

const NavItem = styled.button<{ isActive: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  padding: 10px 12px;
  border: none;
  border-radius: 6px;
  background: ${props => props.isActive ? 'rgba(0, 120, 212, 0.1)' : 'transparent'};
  color: ${props => props.isActive ? '#0078d4' : '#323130'};
  font-size: 14px;
  font-weight: ${props => props.isActive ? '600' : '400'};
  cursor: pointer;
  transition: all 0.2s ease;
  margin-bottom: 4px;

  &:hover {
    background: ${props => props.isActive ? 'rgba(0, 120, 212, 0.15)' : 'rgba(0, 0, 0, 0.05)'};
  }

  &:active {
    transform: scale(0.98);
  }

  .icon {
    margin-right: 10px;
    font-size: 16px;
  }
`;

const SectionTitle = styled.div`
  font-size: 11px;
  font-weight: 600;
  color: #605e5c;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 16px 12px 8px 12px;
  padding: 0;
`;

const ProviderItem = styled.div<{ isConnected: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  margin: 2px 12px;
  border-radius: 4px;
  font-size: 13px;
  color: ${props => props.isConnected ? '#107c10' : '#605e5c'};
  background: ${props => props.isConnected ? 'rgba(16, 124, 16, 0.1)' : 'transparent'};
  transition: all 0.2s ease;

  &:hover {
    background: ${props => props.isConnected ? 'rgba(16, 124, 16, 0.15)' : 'rgba(0, 0, 0, 0.05)'};
  }

  .provider-info {
    display: flex;
    align-items: center;

    .icon {
      margin-right: 8px;
    }
  }

  .status {
    font-size: 8px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: ${props => props.isConnected ? '#107c10' : '#d13438'};
  }
`;

const ConnectButton = styled.button`
  background: transparent;
  border: 1px solid #0078d4;
  border-radius: 4px;
  padding: 6px 12px;
  font-size: 11px;
  color: #0078d4;
  cursor: pointer;
  margin: 8px 12px;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(0, 120, 212, 0.1);
  }

  &:active {
    background: rgba(0, 120, 212, 0.2);
  }
`;

export const Sidebar: React.FC<SidebarProps> = ({ appState, updateAppState }) => {
  const handleNavigation = (view: 'chat' | 'files' | 'settings') => {
    updateAppState({ currentView: view });
  };

  const handleConnectProvider = (providerId: string) => {
    // This will be implemented when we add OAuth flows
    console.log('Connecting to:', providerId);

    // For now, simulate connection
    const updatedProviders = appState.cloudProviders.map(provider =>
      provider.id === providerId
        ? { ...provider, isConnected: !provider.isConnected }
        : provider
    );

    updateAppState({ cloudProviders: updatedProviders });
  };

  return (
    <SidebarContainer>
      <NavSection>
        <NavItem
          isActive={appState.currentView === 'chat'}
          onClick={() => handleNavigation('chat')}
        >
          <span className="icon">💬</span>
          Chat
        </NavItem>
        <NavItem
          isActive={appState.currentView === 'files'}
          onClick={() => handleNavigation('files')}
        >
          <span className="icon">📁</span>
          Files
        </NavItem>
        <NavItem
          isActive={appState.currentView === 'settings'}
          onClick={() => handleNavigation('settings')}
        >
          <span className="icon">⚙️</span>
          Settings
        </NavItem>
      </NavSection>

      <SectionTitle>Cloud Storage</SectionTitle>

      {appState.cloudProviders.map((provider) => (
        <ProviderItem key={provider.id} isConnected={provider.isConnected}>
          <div className="provider-info">
            <span className="icon">{provider.icon}</span>
            <span>{provider.name}</span>
          </div>
          <div className="status"></div>
        </ProviderItem>
      ))}

      <ConnectButton onClick={() => handleConnectProvider('onedrive')}>
        Connect Services
      </ConnectButton>
    </SidebarContainer>
  );
};