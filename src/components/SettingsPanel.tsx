import React, { useState } from 'react';
import styled from 'styled-components';
import { AppState } from '../types';

interface SettingsPanelProps {
  appState: AppState;
  updateAppState: (updates: Partial<AppState>) => void;
}

const SettingsContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: white;
`;

const SettingsHeader = styled.div`
  padding: 20px 20px 16px 20px;
  border-bottom: 1px solid #e1dfdd;
  background: #fafafa;
`;

const Title = styled.h2`
  margin: 0 0 8px 0;
  font-size: 20px;
  font-weight: 600;
  color: #323130;
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 14px;
  color: #605e5c;
`;

const SettingsContent = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
`;

const Section = styled.div`
  margin-bottom: 32px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const SectionTitle = styled.h3`
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #323130;
`;

const SectionDescription = styled.p`
  margin: 0 0 16px 0;
  font-size: 14px;
  color: #605e5c;
  line-height: 1.4;
`;

const ProviderCard = styled.div<{ isConnected: boolean }>`
  border: 1px solid ${props => props.isConnected ? '#107c10' : '#e1dfdd'};
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  background: ${props => props.isConnected ? 'rgba(16, 124, 16, 0.05)' : 'white'};
  transition: all 0.2s ease;

  &:hover {
    border-color: ${props => props.isConnected ? '#107c10' : '#0078d4'};
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
`;

const ProviderHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
`;

const ProviderInfo = styled.div`
  display: flex;
  align-items: center;

  .icon {
    margin-right: 12px;
    font-size: 24px;
  }

  .details {
    .name {
      font-size: 16px;
      font-weight: 500;
      color: #323130;
      margin-bottom: 2px;
    }

    .status {
      font-size: 12px;
      color: #605e5c;
    }
  }
`;

const StatusBadge = styled.div<{ isConnected: boolean }>`
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  background: ${props => props.isConnected ? '#107c10' : '#d13438'};
  color: white;
`;

const ConnectButton = styled.button<{ isConnected: boolean }>`
  background: ${props => props.isConnected ? '#d13438' : 'linear-gradient(45deg, #0078d4, #106ebe)'};
  border: none;
  border-radius: 4px;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 12px;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 120, 212, 0.3);
  }

  &:active {
    transform: translateY(0);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
`;

const ProviderDescription = styled.div`
  font-size: 13px;
  color: #605e5c;
  line-height: 1.4;
`;

const ApiKeySection = styled.div`
  background: #fff8dc;
  border: 1px solid #f0e68c;
  border-radius: 6px;
  padding: 16px;
  margin-bottom: 16px;
`;

const ApiKeyTitle = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: #8b4513;
  margin-bottom: 8px;
  display: flex;
  align-items: center;

  .icon {
    margin-right: 8px;
  }
`;

const ApiKeyDescription = styled.div`
  font-size: 13px;
  color: #8b4513;
  line-height: 1.4;
`;

const ApiKeyInput = styled.input`
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #e1dfdd;
  border-radius: 4px;
  font-size: 14px;
  font-family: monospace;
  margin-top: 8px;

  &:focus {
    outline: none;
    border-color: #0078d4;
    box-shadow: 0 0 0 2px rgba(0, 120, 212, 0.2);
  }
`;

const DisclaimerSection = styled.div`
  background: #f8f9fa;
  border: 1px solid #e1dfdd;
  border-radius: 6px;
  padding: 16px;
`;

const DisclaimerTitle = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: #323130;
  margin-bottom: 8px;
`;

const DisclaimerText = styled.div`
  font-size: 13px;
  color: #605e5c;
  line-height: 1.4;

  a {
    color: #0078d4;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
`;

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ appState, updateAppState }) => {
  const [isConnecting, setIsConnecting] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState(process.env.ANTHROPIC_API_KEY || '');

  const handleToggleConnection = async (providerId: string) => {
    setIsConnecting(providerId);

    try {
      const provider = appState.cloudProviders.find(p => p.id === providerId);
      if (!provider) return;

      if (provider.isConnected) {
        // Disconnect
        const updatedProviders = appState.cloudProviders.map(p =>
          p.id === providerId
            ? { ...p, isConnected: false, userInfo: undefined }
            : p
        );
        updateAppState({ cloudProviders: updatedProviders });
      } else {
        // Connect - this would normally trigger OAuth flow
        console.log(`Connecting to ${provider.name}...`);

        // For demo purposes, simulate successful connection
        setTimeout(() => {
          const updatedProviders = appState.cloudProviders.map(p =>
            p.id === providerId
              ? {
                  ...p,
                  isConnected: true,
                  userInfo: {
                    name: 'Demo User',
                    email: 'user@example.com'
                  }
                }
              : p
          );
          updateAppState({ cloudProviders: updatedProviders });
          setIsConnecting(null);
        }, 2000);

        return; // Skip the setIsConnecting(null) below
      }
    } catch (error) {
      console.error(`Failed to toggle connection for ${providerId}:`, error);
    } finally {
      setTimeout(() => setIsConnecting(null), 100);
    }
  };

  const handleApiKeyChange = (value: string) => {
    setApiKey(value);
    // In a real implementation, you'd save this securely
    if (typeof window !== 'undefined' && (window as any).process) {
      (window as any).process.env.ANTHROPIC_API_KEY = value;
    }
  };

  const providers = [
    {
      ...appState.cloudProviders.find(p => p.id === 'onedrive')!,
      description: 'Access files from your Microsoft OneDrive account. Seamlessly open and edit Excel files stored in the cloud.'
    },
    {
      ...appState.cloudProviders.find(p => p.id === 'googledrive')!,
      description: 'Connect to Google Drive to access Google Sheets and other documents. Convert and import data from Google Sheets.'
    },
    {
      ...appState.cloudProviders.find(p => p.id === 'dropbox')!,
      description: 'Browse and manage files stored in your Dropbox account. Download and import spreadsheets for analysis.'
    }
  ];

  return (
    <SettingsContainer>
      <SettingsHeader>
        <Title>Settings</Title>
        <Subtitle>Manage your connections and preferences</Subtitle>
      </SettingsHeader>

      <SettingsContent>
        <Section>
          <SectionTitle>AI Configuration</SectionTitle>
          <ApiKeySection>
            <ApiKeyTitle>
              <span className="icon">🔑</span>
              Anthropic API Key
            </ApiKeyTitle>
            <ApiKeyDescription>
              Enter your Anthropic API key to enable Claude AI features. You can get an API key from the{' '}
              <a href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer">
                Anthropic Console
              </a>.
            </ApiKeyDescription>
            <ApiKeyInput
              type="password"
              placeholder="sk-ant-api..."
              value={apiKey}
              onChange={(e) => handleApiKeyChange(e.target.value)}
            />
          </ApiKeySection>
        </Section>

        <Section>
          <SectionTitle>Cloud Storage Connections</SectionTitle>
          <SectionDescription>
            Connect your cloud storage accounts to access files directly within Excel.
            All connections are secure and use OAuth authentication.
          </SectionDescription>

          {providers.map((provider) => (
            <ProviderCard key={provider.id} isConnected={provider.isConnected}>
              <ProviderHeader>
                <ProviderInfo>
                  <span className="icon">{provider.icon}</span>
                  <div className="details">
                    <div className="name">{provider.name}</div>
                    <div className="status">
                      {provider.isConnected
                        ? `Connected as ${provider.userInfo?.email || 'Unknown User'}`
                        : 'Not connected'
                      }
                    </div>
                  </div>
                </ProviderInfo>
                <StatusBadge isConnected={provider.isConnected}>
                  {provider.isConnected ? 'Connected' : 'Disconnected'}
                </StatusBadge>
              </ProviderHeader>

              <ProviderDescription>
                {provider.description}
              </ProviderDescription>

              <ConnectButton
                isConnected={provider.isConnected}
                onClick={() => handleToggleConnection(provider.id)}
                disabled={isConnecting === provider.id}
              >
                {isConnecting === provider.id
                  ? 'Connecting...'
                  : provider.isConnected
                  ? 'Disconnect'
                  : 'Connect'
                }
              </ConnectButton>
            </ProviderCard>
          ))}
        </Section>

        <Section>
          <SectionTitle>Disclaimer</SectionTitle>
          <DisclaimerSection>
            <DisclaimerTitle>Important Notice</DisclaimerTitle>
            <DisclaimerText>
              This add-in is inspired by Microsoft Copilot and is created for personal use and experimentation only.
              Microsoft Copilot is a trademark of Microsoft Corporation. This project is not affiliated with,
              endorsed by, or sponsored by Microsoft Corporation.
              <br /><br />
              AI capabilities are powered by{' '}
              <a href="https://claude.ai" target="_blank" rel="noopener noreferrer">
                Anthropic Claude
              </a>.
              Please ensure you comply with all terms of service for connected services.
            </DisclaimerText>
          </DisclaimerSection>
        </Section>
      </SettingsContent>
    </SettingsContainer>
  );
};