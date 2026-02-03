
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Layout } from './components/Layout';
import { Header } from './components/Header';
import { HomeScreen } from './components/HomeScreen';
import { AppointmentForm } from './components/AppointmentForm';
import { SuccessScreen } from './components/SuccessScreen';
import { ConsultationScreen } from './components/ConsultationScreen';
import { SpecialtiesScreen } from './components/SpecialtiesScreen';
import { DoctorsListScreen } from './components/DoctorsListScreen';
import { DocumentsListScreen } from './components/DocumentsListScreen';
import { PracticalInfoScreen } from './components/PracticalInfoScreen';
import { CenterRulesScreen } from './components/CenterRulesScreen';
import { CenterMapScreen } from './components/CenterMapScreen';
import { SchedulesScreen } from './components/SchedulesScreen';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { Screensaver } from './components/Screensaver';
import { FormStep } from './types';
import { Clock, Fingerprint } from 'lucide-react';

function App() {
  const [currentStep, setCurrentStep] = useState<FormStep>('home');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('');
  const [showScreensaver, setShowScreensaver] = useState(false);
  const [isAccessible, setIsAccessible] = useState(() => localStorage.getItem('accessibilityMode') === 'true');
  const [showInactivityWarning, setShowInactivityWarning] = useState(false);
  const [countdown, setCountdown] = useState(10);

  const idleWarningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const screensaverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const TIMEOUT_WARNING_MS = 50000; 
  const TIMEOUT_SCREENSAVER_MS = 120000; 
  const COUNTDOWN_START = 10;

  const handleReturnHome = useCallback(() => {
    setCurrentStep('home');
    setSelectedSpecialty('');
    setShowInactivityWarning(false);
    setShowScreensaver(false);
  }, []);

  const resetAllInactivityTimers = useCallback(() => {
    if (idleWarningTimerRef.current) clearTimeout(idleWarningTimerRef.current);
    if (screensaverTimerRef.current) clearTimeout(screensaverTimerRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

    setShowScreensaver(false);
    setShowInactivityWarning(false);
    setCountdown(COUNTDOWN_START);

    screensaverTimerRef.current = setTimeout(() => {
      setShowScreensaver(true);
      setCurrentStep('home');
    }, TIMEOUT_SCREENSAVER_MS);

    const isMainApp = !['home', 'admin-dashboard', 'admin-login'].includes(currentStep);
    if (isMainApp) {
      idleWarningTimerRef.current = setTimeout(() => {
        setShowInactivityWarning(true);
        countdownIntervalRef.current = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              handleReturnHome();
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }, TIMEOUT_WARNING_MS);
    }
  }, [currentStep, handleReturnHome]);

  useEffect(() => {
    const events = ['mousedown', 'touchstart', 'scroll', 'keydown', 'click', 'mousemove'];
    const handleInteraction = () => resetAllInactivityTimers();
    events.forEach(event => window.addEventListener(event, handleInteraction));
    resetAllInactivityTimers();
    return () => {
      events.forEach(event => window.removeEventListener(event, handleInteraction));
      if (idleWarningTimerRef.current) clearTimeout(idleWarningTimerRef.current);
      if (screensaverTimerRef.current) clearTimeout(screensaverTimerRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, [resetAllInactivityTimers]);

  const toggleAccessibility = () => {
    setIsAccessible(prev => {
      const newVal = !prev;
      localStorage.setItem('accessibilityMode', String(newVal));
      return newVal;
    });
  };

  return (
    <div className="h-full w-full">
      {/* Screensaver is moved outside Layout so it's unaffected by .accessible-mode CSS */}
      {showScreensaver && <Screensaver />}

      <Layout 
        isAccessible={isAccessible} 
        onToggleAccessibility={toggleAccessibility}
        onAdminClick={!currentStep.startsWith('admin') ? () => setCurrentStep('admin-login') : undefined}
      >
        {currentStep !== 'admin-dashboard' && (
          <Header 
            onAdminClick={currentStep !== 'admin-login' ? () => setCurrentStep('admin-login') : undefined}
            hideAdminButton={isAccessible} 
            hideDate={currentStep === 'home'}
          />
        )}
        
        {currentStep === 'home' && (
          <HomeScreen 
            onStart={() => setCurrentStep('form')} 
            onSpecialties={() => setCurrentStep('specialties')}
            onDocuments={() => setCurrentStep('documents')}
            onPracticalInfo={() => setCurrentStep('practical-info')}
            onRules={() => setCurrentStep('rules')}
            onMap={() => setCurrentStep('map')}
            onSchedules={() => setCurrentStep('schedules')}
          />
        )}

        {currentStep === 'form' && (
          <AppointmentForm onSuccess={() => setCurrentStep('success')} onCancel={handleReturnHome} />
        )}
        
        {currentStep === 'specialties' && (
          <SpecialtiesScreen 
            onSelectSpecialty={(s) => { setSelectedSpecialty(s); setCurrentStep('doctors'); }} 
            onBack={handleReturnHome} 
          />
        )}

        {currentStep === 'doctors' && (
          <DoctorsListScreen specialty={selectedSpecialty} onBackToSpecialties={() => setCurrentStep('specialties')} onBackHome={handleReturnHome} />
        )}

        {currentStep === 'documents' && <DocumentsListScreen onBack={handleReturnHome} />}
        {currentStep === 'practical-info' && <PracticalInfoScreen onBack={handleReturnHome} />}
        {currentStep === 'rules' && <CenterRulesScreen onBack={handleReturnHome} />}
        {currentStep === 'map' && <CenterMapScreen onBack={handleReturnHome} />}
        {currentStep === 'schedules' && <SchedulesScreen onBack={handleReturnHome} />}
        {currentStep === 'success' && <SuccessScreen onReset={handleReturnHome} />}
        {currentStep === 'admin-login' && <AdminLogin onLoginSuccess={() => setCurrentStep('admin-dashboard')} onCancel={handleReturnHome} />}
        {currentStep === 'admin-dashboard' && <AdminDashboard onLogout={handleLogout} />}

        {showInactivityWarning && !showScreensaver && (
          <div className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-sm flex flex-col items-center justify-center text-white p-4" onClick={resetAllInactivityTimers}>
              <div className="bg-white/10 p-8 rounded-3xl border border-white/20 backdrop-blur-md shadow-2xl flex flex-col items-center max-w-md w-full">
                  <div className="bg-amber-500/20 p-6 rounded-full mb-6 animate-pulse">
                      <Clock size={64} className="text-amber-400" />
                  </div>
                  <h2 className="text-3xl font-bold mb-2 text-center">Vous êtes toujours là ?</h2>
                  <p className="text-slate-300 text-lg mb-8 text-center">Retour à l'accueil dans <strong className="text-white text-xl">{countdown}</strong> secondes.</p>
                  <button className="flex items-center gap-3 px-8 py-4 bg-blue-700 rounded-xl font-bold text-xl shadow-lg" onClick={resetAllInactivityTimers}>
                      <Fingerprint size={28} /> Appuyez pour continuer
                  </button>
              </div>
          </div>
        )}
      </Layout>
    </div>
  );

  function handleLogout() {
    setCurrentStep('home');
  }
}

export default App;
