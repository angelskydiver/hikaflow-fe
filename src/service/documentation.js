import { baseUrl, Get, Post, Put } from '.';
import { UserCredentials } from '../config/helpers/local-storage-helper';

export const FetchDocumentation = async (params) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/fileContent`,
      Authorization,
      params
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const FetchFileStructure = async (repositoryId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/structure/${repositoryId}`,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const ScanFile = async (repositoryName) => {
  try {
    let { Authorization } = UserCredentials();
    return await Post(
      `${baseUrl}/repositoryScan/${repositoryName}`,
      null,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const ScanStatus = async (repositoryName) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/scanStatus/${repositoryName}`,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const AskQuestion = (repositoryId, payload) => {
  try {
    let { Authorization } = UserCredentials();
    return Post(
      `${baseUrl}/repositoryScan/askQuestion/${repositoryId}`,
      payload,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const AskQuestionStream = (repositoryId, payload, onProgress) => {
  return new Promise((resolve, reject) => {
    // Set a timeout to prevent hanging
    const timeout = setTimeout(() => {
      reject(
        new Error('Stream timeout: No response received within 5 minutes')
      );
    }, 300000); // 5 minutes timeout

    const cleanup = () => {
      clearTimeout(timeout);
    };

    try {
      let { Authorization } = UserCredentials();
      let accumulatedText = ''; // Track accumulated streaming text

      fetch(`${baseUrl}/repositoryScan/askQuestion/${repositoryId}`, {
        method: 'POST',
        headers: {
          Authorization: Authorization,
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
        },
        body: JSON.stringify(payload),
        // Add timeout and keep-alive settings
        signal: AbortSignal.timeout(600000), // 10 minutes timeout
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }

          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = ''; // Buffer to accumulate incomplete data

          const processStream = async () => {
            try {
              while (true) {
                const { done, value } = await reader.read();

                if (done) break;

                // Decode the chunk and add to buffer
                const chunk = decoder.decode(value, { stream: true });
                buffer += chunk;

                // Process complete lines from buffer
                const lines = buffer.split('\n');

                // Keep the last incomplete line in buffer
                buffer = lines.pop() || '';

                for (const line of lines) {
                  if (line.trim() === '') continue; // Skip empty lines

                  if (line.startsWith('data: ')) {
                    try {
                      console.log(
                        'Processing line:',
                        line.substring(0, 100) + '...'
                      );
                      const jsonString = line.slice(6).trim();

                      if (!jsonString || jsonString === '{}') continue;

                      // Validate JSON before parsing
                      if (!isValidJSON(jsonString)) {
                        console.warn(
                          'Invalid JSON detected, skipping line:',
                          jsonString.substring(0, 100) + '...'
                        );
                        continue;
                      }

                      const data = JSON.parse(jsonString);
                      console.log('Parsed data step:', data.step);

                      // Handle text chunk streaming
                      if (data.step === 'text_chunk' && data.chunk) {
                        accumulatedText += data.chunk;
                        // Call onProgress with streaming text
                        if (onProgress) {
                          onProgress({
                            step: 'text_chunk',
                            chunk: data.chunk,
                            accumulatedText: accumulatedText,
                            timestamp: data.timestamp,
                            streaming: true,
                          });
                        }
                        continue;
                      }

                      // Always call onProgress for progress updates
                      if (onProgress) {
                        onProgress(data);
                      }

                      // Check if this is the final result
                      if (data.step === 'completed') {
                        console.log('Completed step data:', data);

                        // Give a small delay to ensure all progress updates are processed
                        setTimeout(() => {
                          cleanup();
                          if (data.data) {
                            console.log('Resolving with data.data:', data.data);
                            resolve(data.data);
                          } else {
                            // If no data object, try to resolve with a default response
                            const fallbackResponse = {
                              response:
                                data.message ||
                                'Analysis completed successfully',
                              threadId: data.threadId || null,
                            };
                            console.log(
                              'Resolving with fallback:',
                              fallbackResponse
                            );
                            resolve(fallbackResponse);
                          }
                        }, 100);
                        return;
                      }
                    } catch (parseError) {
                      console.warn(
                        'Error parsing stream data:',
                        parseError.message,
                        'Line length:',
                        line.length,
                        'First 200 chars:',
                        line.substring(0, 200)
                      );
                      // Continue processing other lines even if one fails
                      continue;
                    }
                  }

                  if (line.startsWith('event: end')) {
                    // If we reach end without a completed event, resolve with empty data
                    setTimeout(() => {
                      cleanup();
                      resolve({
                        response: 'Analysis completed',
                        threadId: null,
                      });
                    }, 100);
                    return;
                  }
                }
              }
            } catch (streamError) {
              console.error('Stream processing error:', streamError);
              if (reader) reader.close().catch(console.error);
              cleanup();
              reject(streamError);
            }
          };

          processStream();
        })
        .catch((error) => {
          console.error('Fetch error:', error);
          cleanup();
          reject(error);
        });
    } catch (error) {
      console.log(error);
      cleanup();
      reject(error);
    }
  });
};

// Helper function to validate JSON string
function isValidJSON(str) {
  try {
    // Quick check for basic JSON structure
    if (!str.startsWith('{') || !str.endsWith('}')) {
      return false;
    }

    // Count braces to ensure they're balanced
    let braceCount = 0;
    let inString = false;
    let escaped = false;

    for (let i = 0; i < str.length; i++) {
      const char = str[i];

      if (escaped) {
        escaped = false;
        continue;
      }

      if (char === '\\') {
        escaped = true;
        continue;
      }

      if (char === '"') {
        inString = !inString;
        continue;
      }

      if (!inString) {
        if (char === '{') braceCount++;
        if (char === '}') braceCount--;
      }
    }

    // JSON is valid if braces are balanced and we're not in a string
    return braceCount === 0 && !inString;
  } catch (e) {
    return false;
  }
}

export const FetchSavedQuestion = (repositoryId) => {
  try {
    let { Authorization } = UserCredentials();
    return Get(
      `${baseUrl}/repositoryScan/savedQuestions/${repositoryId}`,
      Authorization
    );
  } catch (error) {
    console.log(error.message);
    throw error;
  }
};

export const SavedAssistedQuestion = (repositoryId) => {
  try {
    let { Authorization } = UserCredentials();
    return Put(
      `${baseUrl}/repositoryScan/savedQuestions/${repositoryId}`,
      null,
      Authorization
    );
  } catch (error) {
    console.log(error.message);
    throw error;
  }
};

export const FetchImpactAnalysisReports = async (
  repositoryId,
  page = 1,
  limit = 10
) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/regressionReports/${repositoryId}`,
      Authorization,
      { page, limit }
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const FetchImpactAnalysisDetail = async (reportId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/regressionReports/detail/${reportId}`,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const FetchImpactAnalytics = async (
  repositoryId,
  timeframe = '30d',
  includeRecommendations = true
) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/impactAnalytics/${repositoryId}`,
      Authorization,
      { timeframe, includeRecommendations }
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const FetchRealtimeInsights = async (repositoryId) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/realtimeInsights/${repositoryId}`,
      Authorization
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const FetchImpactTrends = async (repositoryId, period = '3m') => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/impactTrends/${repositoryId}`,
      Authorization,
      { period }
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

export const FetchFlowDependencies = async (repositoryId, depth = 3) => {
  try {
    let { Authorization } = UserCredentials();
    return await Get(
      `${baseUrl}/repositoryScan/flowDependencies/${repositoryId}`,
      Authorization,
      { depth }
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};
