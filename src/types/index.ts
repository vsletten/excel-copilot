export interface CloudFile {
  id: string;
  name: string;
  type: 'file' | 'folder';
  provider: 'onedrive' | 'googledrive' | 'dropbox';
  size?: number;
  modifiedTime: string;
  downloadUrl?: string;
  thumbnailUrl?: string;
  mimeType?: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
  isThinking?: boolean;
}

export interface CloudProvider {
  id: 'onedrive' | 'googledrive' | 'dropbox';
  name: string;
  icon: string;
  isConnected: boolean;
  userInfo?: {
    name: string;
    email: string;
    avatar?: string;
  };
}

export interface ExcelContext {
  workbook: Excel.Workbook | null;
  worksheet: Excel.Worksheet | null;
  selectedRange: Excel.Range | null;
}

export interface AIResponse {
  message: string;
  suggestions?: string[];
  actions?: {
    type: 'insert_data' | 'create_chart' | 'format_cells' | 'create_formula';
    payload: any;
  }[];
}

export interface AppState {
  isInitialized: boolean;
  cloudProviders: CloudProvider[];
  currentFiles: CloudFile[];
  chatMessages: ChatMessage[];
  isLoading: boolean;
  excelContext: ExcelContext;
  currentView: 'chat' | 'files' | 'settings';
}