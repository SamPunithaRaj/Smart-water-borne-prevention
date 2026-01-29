import { Globe } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { supportedLanguages } from "../translations";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

export const LanguageSelector = ({ className = "" }) => {
  const { language, setLanguage } = useLanguage();

  const currentLanguage = supportedLanguages.find(lang => lang.code === language);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button 
          className={`flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${className}`}
          data-testid="language-selector"
        >
          <Globe className="w-4 h-4 text-slate-600 dark:text-slate-300" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {currentLanguage?.nativeName || 'English'}
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        {supportedLanguages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => setLanguage(lang.code)}
            className={`flex items-center justify-between ${
              language === lang.code ? 'bg-teal-50 dark:bg-teal-900/30' : ''
            }`}
            data-testid={`language-option-${lang.code}`}
          >
            <span>{lang.nativeName}</span>
            {language === lang.code && (
              <span className="w-2 h-2 rounded-full bg-teal-600 dark:bg-teal-400"></span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageSelector;
