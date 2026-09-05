import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calculator,
  Atom,
  Code2,
  Cpu,
  GitFork,
  Brain,
  ArrowUpRight
} from 'lucide-react';

interface TopicCardProps {
  topic: {
    id: string;
    name: string;
    icon: string;
    color: string;
    description: string;
    modulesCount: number;
  };
}

export const TopicCard: React.FC<TopicCardProps> = ({ topic }) => {
  const navigate = useNavigate();

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Calculator':
        return <Calculator className="w-6 h-6 text-amber-600" />;
      case 'Atom':
        return <Atom className="w-6 h-6 text-sky-600" />;
      case 'Code2':
        return <Code2 className="w-6 h-6 text-emerald-600" />;
      case 'Cpu':
        return <Cpu className="w-6 h-6 text-orange-600" />;
      case 'GitFork':
        return <GitFork className="w-6 h-6 text-indigo-600" />;
      case 'Brain':
        return <Brain className="w-6 h-6 text-purple-600" />;
      default:
        return <Calculator className="w-6 h-6 text-slate-600" />;
    }
  };

  const handleClick = () => {
    navigate(`/explore?topic=${encodeURIComponent(topic.name)}`);
  };

  return (
    <div
      onClick={handleClick}
      className="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-subtle hover:shadow-card hover:border-slate-300 transition-all cursor-pointer flex flex-col justify-between"
    >
      <div>
        <div className="flex items-start justify-between">
          <div className={`p-3 rounded-xl bg-gradient-to-br ${topic.color} border flex items-center justify-center`}>
            {getIcon(topic.icon)}
          </div>
          <div className="text-slate-400 group-hover:text-slate-700 transition-colors p-1">
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        <h4 className="font-bold text-slate-900 text-base mt-4 group-hover:text-emerald-700 transition-colors">
          {topic.name}
        </h4>
        <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">
          {topic.description}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
        <span>{topic.modulesCount} modules</span>
        <span className="text-emerald-600 font-semibold group-hover:underline">Explore →</span>
      </div>
    </div>
  );
};
