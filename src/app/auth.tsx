import { Redirect } from 'expo-router';

/**
 * `opngw-auth://auth`, the redirect of connecting an opngw account. The authentication session
 * normally receives it; if the system hands it to the app instead, show the codes.
 */
export default function AuthRedirect() {
  return <Redirect href="/" />;
}
