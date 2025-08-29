
interface SmtpCredentials {
    user: string | null;
    pass: string | null;
}

/**
 * Simulates validating SMTP credentials against a mail server.
 * In a real application, this would use a backend endpoint.
 * For this frontend simulation, it checks for a valid email and a 16-digit
 * app password, and introduces a delay to mimic a network request.
 * @param credentials The SMTP username and password (app password).
 * @returns A promise that resolves to true for valid credentials, false otherwise.
 */
export const validateSmtpConnection = async (credentials: SmtpCredentials): Promise<boolean> => {
    return new Promise(resolve => {
        setTimeout(() => {
            // Mock validation: Succeeds if user is a valid email format and pass is a 16-character string (like a Google App Password).
            const isEmailValid = credentials.user ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.user) : false;
            const isPassValid = credentials.pass ? /^[a-zA-Z0-9]{16}$/.test(credentials.pass.replace(/\s/g, '')) : false;
            
            resolve(isEmailValid && isPassValid);
        }, 1500); // Simulate 1.5 second network delay
    });
};
