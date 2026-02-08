import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { User } from '@supabase/supabase-js';
import Auth from './components/Auth';
import NewDashboard from './components/NewDashboard';
import ResumeOptimization from './components/ResumeOptimization';
import JobAnalysis from './components/JobAnalysis';
import MockInterview from './components/MockInterview';
import InterviewReview from './components/InterviewReview';
import { Home, FileText, Target, MessageSquare, BarChart3, LogOut, Briefcase } from 'lucide-react';

type Page = 'dashboard' | 'resume' | 'jobs' | 'interview' | 'reviews';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        setUser(session?.user ?? null);
      })();
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setCurrentPage('dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="text-gray-600">加载中...</div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const navigation = [
    { id: 'dashboard' as Page, name: '仪表盘', icon: Home },
    { id: 'resume' as Page, name: '简历优化', icon: FileText },
    { id: 'jobs' as Page, name: '岗位分析', icon: Target },
    { id: 'interview' as Page, name: 'AI模拟面试', icon: MessageSquare },
    { id: 'reviews' as Page, name: '复盘分析', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">面试陪伴官</span>
            </div>

            <div className="hidden md:flex items-center gap-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentPage(item.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                      currentPage === item.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {item.name}
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden md:inline">退出</span>
            </button>
          </div>

          <div className="md:hidden flex overflow-x-auto gap-2 pb-2 scrollbar-hide">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentPage(item.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                    currentPage === item.id
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.name}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {currentPage === 'dashboard' && <NewDashboard onNavigate={setCurrentPage} />}
        {currentPage === 'resume' && <ResumeOptimization />}
        {currentPage === 'jobs' && <JobAnalysis />}
        {currentPage === 'interview' && <MockInterview />}
        {currentPage === 'reviews' && <InterviewReview />}
      </main>
    </div>
  );
}

export default App;
