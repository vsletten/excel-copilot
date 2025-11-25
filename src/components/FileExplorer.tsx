import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { AppState, CloudFile } from '../types';

interface FileExplorerProps {
  appState: AppState;
  updateAppState: (updates: Partial<AppState>) => void;
}

const ExplorerContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  background: white;
`;

const ExplorerHeader = styled.div`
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

const ProviderTabs = styled.div`
  display: flex;
  gap: 8px;
  padding: 16px 20px 0 20px;
  border-bottom: 1px solid #e1dfdd;
`;

const ProviderTab = styled.button<{ isActive: boolean; isConnected: boolean }>`
  padding: 8px 16px;
  border: 1px solid ${props => props.isActive ? '#0078d4' : '#e1dfdd'};
  border-radius: 4px;
  background: ${props => props.isActive ? 'rgba(0, 120, 212, 0.1)' : 'white'};
  color: ${props => {
    if (!props.isConnected) return '#c8c6c4';
    return props.isActive ? '#0078d4' : '#323130';
  }};
  font-size: 13px;
  cursor: ${props => props.isConnected ? 'pointer' : 'not-allowed'};
  opacity: ${props => props.isConnected ? 1 : 0.6};
  transition: all 0.2s ease;

  &:hover {
    ${props => props.isConnected && `
      border-color: #0078d4;
      background: rgba(0, 120, 212, 0.05);
    `}
  }

  .icon {
    margin-right: 6px;
  }
`;

const FileList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
`;

const FileItem = styled.div`
  display: flex;
  align-items: center;
  padding: 12px;
  border: 1px solid #e1dfdd;
  border-radius: 6px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: #f8f9fa;
    border-color: #0078d4;
    box-shadow: 0 2px 4px rgba(0, 120, 212, 0.1);
  }

  .file-icon {
    margin-right: 12px;
    font-size: 20px;
  }

  .file-info {
    flex: 1;

    .file-name {
      font-size: 14px;
      font-weight: 500;
      color: #323130;
      margin-bottom: 2px;
    }

    .file-details {
      font-size: 12px;
      color: #605e5c;
    }
  }

  .file-actions {
    display: flex;
    gap: 8px;
    opacity: 0;
    transition: opacity 0.2s ease;
  }

  &:hover .file-actions {
    opacity: 1;
  }
`;

const ActionButton = styled.button`
  background: transparent;
  border: 1px solid #e1dfdd;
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
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  text-align: center;
  color: #605e5c;

  .empty-icon {
    font-size: 48px;
    margin-bottom: 16px;
    opacity: 0.5;
  }

  .empty-title {
    font-size: 16px;
    font-weight: 500;
    margin-bottom: 8px;
  }

  .empty-subtitle {
    font-size: 14px;
  }
`;

const ConnectPrompt = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  text-align: center;
  color: #605e5c;
  padding: 20px;

  .prompt-icon {
    font-size: 64px;
    margin-bottom: 20px;
    opacity: 0.3;
  }

  .prompt-title {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 8px;
    color: #323130;
  }

  .prompt-subtitle {
    font-size: 14px;
    margin-bottom: 20px;
    line-height: 1.4;
  }
`;

const ConnectButton = styled.button`
  background: linear-gradient(45deg, #0078d4, #106ebe);
  border: none;
  border-radius: 4px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 120, 212, 0.3);
  }

  &:active {
    transform: translateY(0);
  }
`;

export const FileExplorer: React.FC<FileExplorerProps> = ({ appState, updateAppState }) => {
  const [activeProvider, setActiveProvider] = useState<string>('onedrive');
  const [isLoading, setIsLoading] = useState(false);

  const connectedProviders = appState.cloudProviders.filter(p => p.isConnected);
  const currentProvider = appState.cloudProviders.find(p => p.id === activeProvider);

  useEffect(() => {
    // Set active provider to first connected one if current is not connected
    if (connectedProviders.length > 0 && !currentProvider?.isConnected) {
      setActiveProvider(connectedProviders[0].id);
    }
  }, [connectedProviders, currentProvider]);

  const loadFiles = async (providerId: string) => {
    setIsLoading(true);
    try {
      // TODO: Implement actual file loading from cloud providers
      // For now, show mock data
      const mockFiles: CloudFile[] = [
        {
          id: '1',
          name: 'Sales Data 2024.xlsx',
          type: 'file',
          provider: providerId as any,
          size: 245760,
          modifiedTime: '2024-01-15T10:30:00Z',
          mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        },
        {
          id: '2',
          name: 'Budget Report.xlsx',
          type: 'file',
          provider: providerId as any,
          size: 156789,
          modifiedTime: '2024-01-10T14:20:00Z',
          mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        },
        {
          id: '3',
          name: 'Financial Analysis',
          type: 'folder',
          provider: providerId as any,
          modifiedTime: '2024-01-12T09:15:00Z'
        }
      ];

      updateAppState({ currentFiles: mockFiles });
    } catch (error) {
      console.error('Failed to load files:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProviderSwitch = (providerId: string) => {
    const provider = appState.cloudProviders.find(p => p.id === providerId);
    if (provider?.isConnected) {
      setActiveProvider(providerId);
      loadFiles(providerId);
    }
  };

  const handleFileAction = async (file: CloudFile, action: 'open' | 'download' | 'import') => {
    try {
      switch (action) {
        case 'open':
          // TODO: Implement file opening
          console.log('Opening file:', file.name);
          break;
        case 'download':
          // TODO: Implement file download
          console.log('Downloading file:', file.name);
          break;
        case 'import':
          // TODO: Implement file import to current Excel workbook
          console.log('Importing file:', file.name);
          break;
      }
    } catch (error) {
      console.error(`Failed to ${action} file:`, error);
    }
  };

  const handleConnect = () => {
    // This will trigger the authentication flow
    console.log('Connecting to cloud services...');
    updateAppState({ currentView: 'settings' });
  };

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return '';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString();
  };

  if (connectedProviders.length === 0) {
    return (
      <ExplorerContainer>
        <ExplorerHeader>
          <Title>Cloud Files</Title>
          <Subtitle>Access and manage your cloud storage files</Subtitle>
        </ExplorerHeader>
        <ConnectPrompt>
          <div className="prompt-icon">☁️</div>
          <div className="prompt-title">Connect Your Cloud Storage</div>
          <div className="prompt-subtitle">
            Connect to OneDrive, Google Drive, or Dropbox to access your files directly in Excel.
            You'll be able to open, import, and analyze your data seamlessly.
          </div>
          <ConnectButton onClick={handleConnect}>
            Connect Cloud Services
          </ConnectButton>
        </ConnectPrompt>
      </ExplorerContainer>
    );
  }

  return (
    <ExplorerContainer>
      <ExplorerHeader>
        <Title>Cloud Files</Title>
        <Subtitle>Browse and manage files from your connected cloud storage</Subtitle>
      </ExplorerHeader>

      <ProviderTabs>
        {appState.cloudProviders.map((provider) => (
          <ProviderTab
            key={provider.id}
            isActive={activeProvider === provider.id}
            isConnected={provider.isConnected}
            onClick={() => handleProviderSwitch(provider.id)}
            disabled={!provider.isConnected}
          >
            <span className="icon">{provider.icon}</span>
            {provider.name}
          </ProviderTab>
        ))}
      </ProviderTabs>

      <FileList>
        {isLoading ? (
          <EmptyState>
            <div className="empty-icon">⟳</div>
            <div className="empty-title">Loading files...</div>
          </EmptyState>
        ) : appState.currentFiles.length === 0 ? (
          <EmptyState>
            <div className="empty-icon">📁</div>
            <div className="empty-title">No files found</div>
            <div className="empty-subtitle">
              This folder appears to be empty or you don't have permission to view its contents.
            </div>
          </EmptyState>
        ) : (
          appState.currentFiles.map((file) => (
            <FileItem key={file.id}>
              <div className="file-icon">
                {file.type === 'folder' ? '📁' : '📊'}
              </div>
              <div className="file-info">
                <div className="file-name">{file.name}</div>
                <div className="file-details">
                  {file.type === 'file' && file.size && `${formatFileSize(file.size)} • `}
                  Modified {formatDate(file.modifiedTime)}
                </div>
              </div>
              {file.type === 'file' && (
                <div className="file-actions">
                  <ActionButton onClick={() => handleFileAction(file, 'open')}>
                    Open
                  </ActionButton>
                  <ActionButton onClick={() => handleFileAction(file, 'import')}>
                    Import
                  </ActionButton>
                  <ActionButton onClick={() => handleFileAction(file, 'download')}>
                    Download
                  </ActionButton>
                </div>
              )}
            </FileItem>
          ))
        )}
      </FileList>
    </ExplorerContainer>
  );
};