export interface Book {
  id: string;
  title: string;
  author: string;
  year: number | null;
  subject: string;
  coverUrl: string | null;
  description?: string;
}

export interface OpenLibraryDoc {
  key?: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  subject?: string[];
  cover_i?: number;
}

export interface OpenLibrarySearchResponse {
  docs?: OpenLibraryDoc[];
}
