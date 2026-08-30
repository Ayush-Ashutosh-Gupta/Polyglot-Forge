export type StrategyType = 
  | 'trailing_concatenation'
  | 'syntax_comment_overlap'
  | 'header_trailer_injection'
  | 'chunk_metadata_injection'
  | 'dual_archive'
  | 'container_embedding';

export type CategoryType = 
  | 'image_archive'
  | 'audio_video'
  | 'document_web'
  | 'code_script'
  | 'deep_chunks';

export interface FileInputConfig {
  label: string;
  expectedExtension: string;
  mimeType: string;
  accept: string;
  description: string;
  defaultSampleName: string;
  sampleType: 'image_png' | 'image_jpeg' | 'image_gif' | 'image_bmp' | 'image_webp' | 'image_svg' | 'image_ico' | 'image_tiff' | 'audio_wav' | 'audio_mp3' | 'audio_ogg' | 'audio_flac' | 'video_mp4' | 'doc_pdf' | 'doc_html' | 'doc_markdown' | 'doc_csv' | 'doc_xml' | 'doc_json' | 'code_js' | 'code_python' | 'code_bash' | 'code_css' | 'code_c' | 'code_sql' | 'code_bat' | 'archive_zip' | 'archive_tar' | 'custom_text';
}

export interface PolyglotPreset {
  id: string;
  name: string;
  extA: string;
  extB: string;
  formatA: string;
  formatB: string;
  strategy: StrategyType;
  category: CategoryType;
  complexity: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  shortSummary: string;
  technicalMechanism: string;
  securityContext: string;
  parserAExplanation: string;
  parserBExplanation: string;
  fileAConfig: FileInputConfig;
  fileBConfig: FileInputConfig;
  defaultPayloadText?: string;
  forgeMethod: string;
}

export interface ByteRegion {
  name: string;
  start: number;
  end: number;
  color: string;
  description: string;
}

export interface ForgedResult {
  preset: PolyglotPreset;
  buffer: ArrayBuffer;
  blob: Blob;
  size: number;
  filenameA: string;
  filenameB: string;
  mimeA: string;
  mimeB: string;
  hashSha256: string;
  hashMd5: string;
  magicBytesA: string;
  magicBytesB: string;
  regions: ByteRegion[];
  boundaryOffset: number;
  forgedTimestamp: number;
}

export interface TestResultItem {
  id: string;
  presetId: string;
  name: string;
  success: boolean;
  message: string;
  details?: string;
  durationMs: number;
}
