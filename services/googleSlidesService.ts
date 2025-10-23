import { SlideContent } from '../types';

// IMPORTANT: These environment variables must be configured in your deployment environment.
// GOOGLE_API_KEY: Your Google Cloud API Key.
// GOOGLE_CLIENT_ID: Your Google Cloud OAuth 2.0 Client ID.
// The app was crashing because these were not set. We've added placeholder
// values to allow the application to load. The Google Slides export feature
// will not work until valid credentials are provided in your actual environment.
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY || 'YOUR_GOOGLE_API_KEY';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';

if (GOOGLE_API_KEY === 'YOUR_GOOGLE_API_KEY' || GOOGLE_CLIENT_ID.startsWith('YOUR_GOOGLE_CLIENT_ID')) {
    console.warn('Google Slides integration is using placeholder credentials. Please set GOOGLE_API_KEY and GOOGLE_CLIENT_ID environment variables for the export feature to work.');
}

const DISCOVERY_DOCS = ["https://slides.googleapis.com/$discovery/rest?version=v1"];
const SCOPES = "https://www.googleapis.com/auth/presentations";

let tokenClient: any;

export const initGapiClient = (callback: () => void) => {
    window.gapi.load('client', async () => {
        await window.gapi.client.init({
            apiKey: GOOGLE_API_KEY,
            discoveryDocs: DISCOVERY_DOCS,
        });
        callback();
    });
};

export const initTokenClient = (callback: (tokenResponse: any) => void) => {
    tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: SCOPES,
        callback: callback,
    });
};

export const requestAccessToken = () => {
    if (tokenClient) {
        tokenClient.requestAccessToken({ prompt: 'consent' });
    } else {
        console.error("Token client not initialized.");
    }
};

export const revokeAccessToken = () => {
    const token = window.gapi.client.getToken();
    if (token) {
        window.google.accounts.oauth2.revoke(token.access_token, () => {
            window.gapi.client.setToken(null);
        });
    }
};

const createSlideRequests = (slides: SlideContent[]) => {
    const requests: any[] = [];
    const EMU_PER_POINT = 12700;
    const SLIDE_WIDTH = 9144000;
    const SLIDE_HEIGHT = 5143500;

    // Title Slide
    const titleSlide = slides[0];
    const titleSlideObjectId = `title_slide_${Date.now()}`;
    const titleObjectId = `title_object_${Date.now()}`;
    const subtitleObjectId = `subtitle_object_${Date.now()}`;
    
    requests.push({
        createSlide: {
            objectId: titleSlideObjectId,
            slideLayoutReference: { predefinedLayout: 'BLANK' },
        },
    });

    // Set background image for title slide
    if (titleSlide.imageUrl) {
        requests.push({
            updatePageProperties: {
                objectId: titleSlideObjectId,
                pageProperties: {
                    pageBackgroundFill: {
                        stretchedPictureFill: { contentUrl: titleSlide.imageUrl }
                    }
                },
                fields: 'pageBackgroundFill'
            }
        });
    }

    // Add a semi-transparent scrim for readability
    const scrimId = `scrim_${Date.now()}`;
    requests.push({
        createShape: {
            objectId: scrimId,
            elementProperties: {
                pageObjectId: titleSlideObjectId,
                size: { width: { magnitude: SLIDE_WIDTH, unit: 'EMU' }, height: { magnitude: SLIDE_HEIGHT, unit: 'EMU' } },
                transform: { scaleX: 1, scaleY: 1, translateX: 0, translateY: 0, unit: 'EMU' }
            },
            shapeType: 'RECTANGLE',
        }
    });
    requests.push({
        updateShapeProperties: {
            objectId: scrimId,
            shapeProperties: {
                shapeBackgroundFill: {
                    solidFill: { color: { rgbColor: { red: 0, green: 0, blue: 0 } }, alpha: 0.5 }
                },
                outline: {
                    outlineFill: {
                        solidFill: { color: { rgbColor: { red: 0, green: 0, blue: 0 } }, alpha: 0 }
                    }
                }
            },
            fields: 'shapeBackgroundFill,outline'
        }
    });

    // Add Title and Subtitle text boxes
    requests.push({
        createShape: {
            objectId: titleObjectId,
            shapeType: 'TEXT_BOX',
            elementProperties: {
                pageObjectId: titleSlideObjectId,
                size: { width: { magnitude: SLIDE_WIDTH * 0.9, unit: 'EMU' }, height: { magnitude: SLIDE_HEIGHT * 0.3, unit: 'EMU' } },
                transform: { scaleX: 1, scaleY: 1, translateX: SLIDE_WIDTH * 0.05, translateY: SLIDE_HEIGHT * 0.3, unit: 'EMU' }
            }
        }
    });
    requests.push({ insertText: { objectId: titleObjectId, text: titleSlide.title } });
    requests.push({
        updateTextStyle: {
            objectId: titleObjectId,
            style: {
                fontFamily: 'Lexend',
                fontSize: { magnitude: 52, unit: 'PT' },
                foregroundColor: { opaqueColor: { rgbColor: { red: 1, green: 1, blue: 1 } } },
                bold: true
            },
            textRange: { type: 'ALL' },
            fields: 'fontFamily,fontSize,foregroundColor,bold'
        }
    },
    {
        updateParagraphStyle: {
            objectId: titleObjectId,
            style: { alignment: 'CENTER' },
            textRange: { type: 'ALL' },
            fields: 'alignment'
        }
    });

    if (titleSlide.points[0]) {
        requests.push({
            createShape: {
                objectId: subtitleObjectId,
                shapeType: 'TEXT_BOX',
                elementProperties: {
                    pageObjectId: titleSlideObjectId,
                    size: { width: { magnitude: SLIDE_WIDTH * 0.9, unit: 'EMU' }, height: { magnitude: SLIDE_HEIGHT * 0.1, unit: 'EMU' } },
                    transform: { scaleX: 1, scaleY: 1, translateX: SLIDE_WIDTH * 0.05, translateY: SLIDE_HEIGHT * 0.55, unit: 'EMU' }
                }
            }
        });
        requests.push({ insertText: { objectId: subtitleObjectId, text: titleSlide.points[0] } });
        requests.push({
            updateTextStyle: {
                objectId: subtitleObjectId,
                style: {
                    fontFamily: 'Lexend',
                    fontSize: { magnitude: 24, unit: 'PT' },
                    foregroundColor: { opaqueColor: { rgbColor: { red: 0.67, green: 0.88, blue: 0.99 } } }
                },
                textRange: { type: 'ALL' },
                fields: 'fontFamily,fontSize,foregroundColor'
            }
        },
        {
            updateParagraphStyle: {
                objectId: subtitleObjectId,
                style: { alignment: 'CENTER' },
                textRange: { type: 'ALL' },
                fields: 'alignment'
            }
        });
    }

    // Content Slides
    slides.slice(1).forEach((slide, index) => {
        const slideObjectId = `content_slide_${index}_${Date.now()}`;
        const titleId = `content_title_${index}_${Date.now()}`;
        const bodyId = `content_body_${index}_${Date.now()}`;
        
        requests.push({
            createSlide: {
                objectId: slideObjectId,
                slideLayoutReference: { predefinedLayout: 'TITLE_AND_BODY' },
                placeholderIdMappings: [
                    { layoutPlaceholder: { type: 'TITLE' }, objectId: titleId },
                    { layoutPlaceholder: { type: 'BODY' }, objectId: bodyId },
                ],
            },
        });
        requests.push({ insertText: { objectId: titleId, text: slide.title } });

        // Move body to the left to make space for the image
        requests.push({
            updateShapeProperties: {
                objectId: bodyId,
                shapeProperties: {
                    size: { width: { magnitude: SLIDE_WIDTH * 0.5, unit: 'EMU' } },
                },
                fields: 'size.width'
            }
        });

        requests.push({ insertText: { objectId: bodyId, text: slide.points.join('\n') } });
        requests.push({
            createParagraphBullets: {
                objectId: bodyId,
                textRange: { type: 'ALL' },
                bulletPreset: 'BULLET_DISC_CIRCLE_SQUARE'
            }
        });

        if (slide.imageUrl) {
            const imageId = `image_${index}_${Date.now()}`;
            const imgWidth = SLIDE_WIDTH * 0.4;
            const imgHeight = imgWidth / (16/9); // maintain aspect ratio
            requests.push({
                createImage: {
                    objectId: imageId,
                    url: slide.imageUrl,
                    elementProperties: {
                        pageObjectId: slideObjectId,
                        size: {
                            width: { magnitude: imgWidth, unit: 'EMU' },
                            height: { magnitude: imgHeight, unit: 'EMU' }
                        },
                        transform: {
                            scaleX: 1, scaleY: 1,
                            translateX: SLIDE_WIDTH * 0.55,
                            translateY: (SLIDE_HEIGHT - imgHeight) * 0.5,
                            unit: 'EMU'
                        }
                    }
                }
            })
        }
    });

    return requests;
};


export const createPresentation = async (slides: SlideContent[]): Promise<{ presentationId: string; presentationUrl: string } | null> => {
    if (!slides || slides.length === 0) {
        throw new Error("No slides content provided.");
    }
    
    if (GOOGLE_API_KEY === 'YOUR_GOOGLE_API_KEY') {
        throw new Error("Cannot create presentation: Google API Key is a placeholder. Please configure it in your environment.");
    }

    try {
        const presentation = await window.gapi.client.slides.presentations.create({
            title: slides[0].title || 'AI Generated Presentation',
        });

        const presentationId = presentation.result.presentationId;
        if (!presentationId) {
            throw new Error("Failed to create presentation.");
        }

        const requests = createSlideRequests(slides);
        
        // The first slide is created by default, so we need to delete it.
        const defaultSlideId = presentation.result.slides[0].objectId;
        requests.unshift({ deleteObject: { objectId: defaultSlideId } });

        await window.gapi.client.slides.presentations.batchUpdate({
            presentationId,
            requests,
        });
        
        const presentationUrl = `https://docs.google.com/presentation/d/${presentationId}/edit`;
        return { presentationId, presentationUrl };

    } catch (error) {
        console.error('Error creating presentation:', error);
        const gapiError = error as any;
        if (gapiError?.result?.error?.message) {
             throw new Error(`Google Slides API Error: ${gapiError.result.error.message}`);
        }
        throw new Error("An error occurred while communicating with the Google Slides API.");
    }
};