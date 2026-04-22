import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Trophy } from 'lucide-react';

export default function Login() {
  const { session } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (session) {
      navigate('/painel');
    }
  }, [session, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="inline-flex bg-primary p-3 rounded-2xl mb-4">
            <Trophy className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold">Bem-vindo de volta</h1>
          <p className="text-muted-foreground mt-2">Entra para gerir as tuas convocatórias</p>
        </div>

        <div className="glass-card p-8 rounded-3xl shadow-2xl">
          <Auth
            supabaseClient={supabase}
            appearance={{
              theme: ThemeSupa,
              variables: {
                default: {
                  colors: {
                    brand: '#22c55e',
                    brandAccent: '#16a34a',
                    inputBackground: 'transparent',
                    inputText: 'white',
                    inputPlaceholder: '#64748b',
                  },
                },
              },
              className: {
                container: 'auth-container',
                button: 'auth-button',
                input: 'auth-input',
              }
            }}
            theme="dark"
            providers={[]}
            localization={{
              variables: {
                sign_in: {
                  email_label: 'Email',
                  password_label: 'Palavra-passe',
                  button_label: 'Entrar',
                  loading_button_label: 'A entrar...',
                  social_provider_text: 'Entrar com {{provider}}',
                  link_text: 'Já tens conta? Entra aqui',
                },
                sign_up: {
                  email_label: 'Email',
                  password_label: 'Palavra-passe',
                  button_label: 'Criar Conta',
                  loading_button_label: 'A criar conta...',
                  link_text: 'Não tens conta? Regista-te',
                },
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}
