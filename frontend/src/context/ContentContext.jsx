import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DEFAULT_CONTENT } from '../data/defaultContent';
import { contentService } from '../services/contentService';

const mergeSection = (base, saved) =>
  saved && typeof saved === 'object' && !Array.isArray(saved) ? { ...base, ...saved } : base;

// built-in default  <  saved on the server  <  edits saved only in this browser
const buildContent = (server = {}, local = {}) => {
  const result = {};
  Object.keys(DEFAULT_CONTENT).forEach((key) => {
    result[key] = mergeSection(mergeSection(DEFAULT_CONTENT[key], server[key]), local[key]);
  });
  return result;
};

const ContentContext = createContext({
  content: DEFAULT_CONTENT,
  loading: false,
  refresh: async () => {}
});

export const ContentProvider = ({ children }) => {
  const [content, setContent] = useState(() =>
    buildContent(contentService.getCached(), contentService.getLocal())
  );
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const server = await contentService.fetchServer();
    setContent(buildContent(server, contentService.getLocal()));
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <ContentContext.Provider value={{ content, loading, refresh }}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = () => useContext(ContentContext);