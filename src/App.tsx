/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as ExcelJS from 'exceljs';
import { 
  User, 
  BookOpen, 
  Star, 
  AlertCircle, 
  Copy, 
  Check, 
  Sparkles,
  ClipboardList,
  GraduationCap,
  History,
  Trash2,
  ChevronDown,
  X,
  School,
  Save,
  Files,
  Layout,
  Type,
  Download,
  Upload,
  UserPlus
} from 'lucide-react';
import { SD_DATA, TEMPLATES, SENTENCE_FRAGMENTS, PLACEHOLDERS } from './constants';

interface CustomTemplate {
  id: string;
  category: string;
  text: string;
}

interface AssessmentEntry {
  id: string;
  goal: string;
  mastery: string;
}

interface StudentSessionData {
  assessments: AssessmentEntry[];
  draftNarrative: string;
  finalNarrative: string;
}

const MASTERY_LEVELS = [
  { label: 'Sempurna', value: 'Sangat Baik', category: 'kuasai' },
  { label: 'Baik', value: 'Baik', category: 'kuasai' },
  { label: 'Cukup', value: 'Cukup', category: 'bimbingan' },
  { label: 'Kurang', value: 'Perlu Bimbingan', category: 'bimbingan' },
];

const DEFAULT_JENJANG = [
  { id: 'SD', name: 'SD/Sederajat', enabled: true },
];

export default function App() {
  const [students, setStudents] = useState<string[]>([]);
  const [selectedStudentIdx, setSelectedStudentIdx] = useState<number | ''>('');
  const [studentSessionData, setStudentSessionData] = useState<Record<string, StudentSessionData>>({});
  
  const [level, setLevel] = useState('SD');
  const [customLevels, setCustomLevels] = useState<{id: string, name: string}[]>([]);
  const [studentClass, setStudentClass] = useState<number | string | ''>('');
  const [subject, setSubject] = useState('');
  const [assessments, setAssessments] = useState<AssessmentEntry[]>([]);
  const [customSubjects, setCustomSubjects] = useState<Record<string, string[]>>({});
  const [customCompetencies, setCustomCompetencies] = useState<Record<string, string[]>>({});
  const [draftNarrative, setDraftNarrative] = useState('');
  const [finalNarrative, setFinalNarrative] = useState('');
  const [isCopiedFinal, setIsCopiedFinal] = useState(false);
  const [isCopiedDraft, setIsCopiedDraft] = useState(false);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [customTemplates, setCustomTemplates] = useState<CustomTemplate[]>([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [showSubjectManager, setShowSubjectManager] = useState(false);
  const [showCustomManager, setShowCustomManager] = useState(false);
  const [showLevelManager, setShowLevelManager] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [bulkImportText, setBulkImportText] = useState('');
  const [newCompInput, setNewCompInput] = useState('');
  const [newSubjectInput, setNewSubjectInput] = useState('');
  const [newLevelInput, setNewLevelInput] = useState('');
  const [tempLabel, setTempLabel] = useState('');

  // Derived Name
  const name = useMemo(() => {
    if (selectedStudentIdx === '') return '';
    return students[selectedStudentIdx] || '';
  }, [students, selectedStudentIdx]);

  // Load initial data from localStorage
  useEffect(() => {
    const savedTemplates = localStorage.getItem('narasi_rapor_custom_templates');
    if (savedTemplates) setCustomTemplates(JSON.parse(savedTemplates));

    const savedCustomSubjects = localStorage.getItem('narasi_rapor_custom_subjects');
    if (savedCustomSubjects) setCustomSubjects(JSON.parse(savedCustomSubjects));

    const savedCustomCompetencies = localStorage.getItem('narasi_rapor_custom_competencies');
    if (savedCustomCompetencies) setCustomCompetencies(JSON.parse(savedCustomCompetencies));

    const savedCustomLevels = localStorage.getItem('narasi_rapor_custom_levels');
    if (savedCustomLevels) setCustomLevels(JSON.parse(savedCustomLevels));

    const savedLevel = localStorage.getItem('narasi_rapor_level');
    if (savedLevel) setLevel(savedLevel);
  }, []);

  // Save level to localStorage
  useEffect(() => {
    localStorage.setItem('narasi_rapor_level', level);
  }, [level]);

  // Derived Jenjang List
  const allLevels = useMemo(() => [...DEFAULT_JENJANG, ...customLevels], [customLevels]);

  // Custom Data Helpers
  const addCustomLevel = (newName: string) => {
    if (!newName.trim()) return;
    const newId = newName.trim().toUpperCase().replace(/\s+/g, '_');
    if (allLevels.find(l => l.id === newId)) return;
    
    const updated = [...customLevels, { id: newId, name: newName.trim() }];
    setCustomLevels(updated);
    localStorage.setItem('narasi_rapor_custom_levels', JSON.stringify(updated));
    setNewLevelInput('');
  };

  const removeCustomLevel = (idToRemove: string) => {
    const updated = customLevels.filter(l => l.id !== idToRemove);
    setCustomLevels(updated);
    localStorage.setItem('narasi_rapor_custom_levels', JSON.stringify(updated));
    if (level === idToRemove) setLevel('SD');
  };

  const nameRef = React.useRef(name);

  // Session Management: Sync current state to studentSessionData
  useEffect(() => {
    // Only sync if the name hasn't changed since the last load/switch
    // This prevents the "new name + old data" race condition
    if (name && name === nameRef.current) {
      setStudentSessionData(prev => ({
        ...prev,
        [name]: {
          assessments,
          draftNarrative,
          finalNarrative
        }
      }));
    }
  }, [assessments, draftNarrative, finalNarrative, name]);

  // Session Management: Load data when student changes
  const handleStudentChange = (idx: number | '') => {
    // 1. Force save current state to the PREVIOUS student before switching
    if (name) {
      setStudentSessionData(prev => ({
        ...prev,
        [name]: {
          assessments,
          draftNarrative,
          finalNarrative
        }
      }));
    }
    
    // 2. Switch student
    setSelectedStudentIdx(idx);
    
    // 3. Update Ref and Load target student data
    if (idx !== '') {
      const targetName = students[idx];
      nameRef.current = targetName; // Update ref immediately
      const saved = studentSessionData[targetName];
      if (saved) {
        setAssessments(saved.assessments);
        setDraftNarrative(saved.draftNarrative);
        setFinalNarrative(saved.finalNarrative);
      } else {
        setAssessments([]);
        setDraftNarrative('');
        setFinalNarrative('');
      }
    } else {
      nameRef.current = '';
      setAssessments([]);
      setDraftNarrative('');
      setFinalNarrative('');
    }
  };

  const importStudents = () => {
    const list = bulkImportText.split('\n').map(s => s.trim()).filter(s => s !== '');
    if (list.length > 0) {
      setStudents(list);
      setSelectedStudentIdx(0);
      
      // Initialize if not exists
      const newSessionData = { ...studentSessionData };
      list.forEach(n => {
        if (!newSessionData[n]) {
          newSessionData[n] = { assessments: [], draftNarrative: '', finalNarrative: '' };
        }
      });
      setStudentSessionData(newSessionData);
      
      const firstStudent = list[0];
      setAssessments(newSessionData[firstStudent].assessments);
      setDraftNarrative(newSessionData[firstStudent].draftNarrative);
      setFinalNarrative(newSessionData[firstStudent].finalNarrative);
      
      setShowImportDialog(false);
      setBulkImportText('');
    }
  };

  const exportToExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Narasi Rapor');

    // Title / Headers
    worksheet.columns = [
      { header: 'Nama Siswa', key: 'name', width: 30 },
      { header: 'Narasi Rapor', key: 'narrative', width: 100 }
    ];

    // Style the header
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'F3F4F6' }
    };

    students.forEach(s => {
      const session = studentSessionData[s];
      const html = session?.finalNarrative || '';
      
      // Parse HTML to Rich Text for Excel
      const richText: any[] = [];
      // Replace <p> and <br> with newlines for parsing
      const formattedHtml = html
        .replace(/<\/p>/g, '\n')
        .replace(/<br\s*\/?>/g, '\n');
        
      const parts = formattedHtml.split(/(<[^>]+>)/g);
      let isBold = false;
      
      parts.forEach(part => {
        if (part.toLowerCase().startsWith('<b') || part.toLowerCase().startsWith('<strong')) {
          isBold = true;
        } else if (part.toLowerCase().startsWith('</b') || part.toLowerCase().startsWith('</strong')) {
          isBold = false;
        } else if (!part.startsWith('<')) {
          if (part) {
            richText.push({ 
              text: part.replace(/&nbsp;/g, ' '), 
              font: { bold: isBold, size: 11, name: 'Calibri' } 
            });
          }
        }
      });

      const row = worksheet.addRow({
        name: s,
        narrative: { richText }
      });

      // Enable text wrapping for the narrative column
      row.getCell(2).alignment = { wrapText: true, vertical: 'top' };
      row.getCell(1).alignment = { vertical: 'top' };
    });

    // Generate buffer and trigger download
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `Narasi_Rapor_${level}_Kelas_${studentClass || 'Semua'}.xlsx`;
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  // Derived lists based on assessments
  const masteredList = useMemo(() => {
    return assessments
      .filter(a => MASTERY_LEVELS.find(l => l.value === a.mastery)?.category === 'kuasai')
      .map(a => a.goal)
      .filter(g => g !== '');
  }, [assessments]);

  const guidanceList = useMemo(() => {
    return assessments
      .filter(a => MASTERY_LEVELS.find(l => l.value === a.mastery)?.category === 'bimbingan')
      .map(a => a.goal)
      .filter(g => g !== '');
  }, [assessments]);

  // Custom Data Helpers
  const addCustomSubject = (newName: string) => {
    if (!newName.trim() || !studentClass) return;
    const key = `${level}-${studentClass}`;
    const current = customSubjects[key] || [];
    if (current.includes(newName.trim())) return;
    const updated = { ...customSubjects, [key]: [...current, newName.trim()] };
    setCustomSubjects(updated);
    localStorage.setItem('narasi_rapor_custom_subjects', JSON.stringify(updated));
    setNewSubjectInput('');
  };

  const removeCustomSubject = (nameToRemove: string) => {
    if (!studentClass) return;
    const key = `${level}-${studentClass}`;
    const current = customSubjects[key] || [];
    const updated = { ...customSubjects, [key]: current.filter(s => s !== nameToRemove) };
    setCustomSubjects(updated);
    localStorage.setItem('narasi_rapor_custom_subjects', JSON.stringify(updated));
  };

  const addCustomCompetency = (subjectName: string, newComp: string) => {
    if (!newComp.trim()) return;
    const key = `${level}-${studentClass}-${subjectName}`;
    const current = customCompetencies[key] || [];
    if (current.includes(newComp.trim())) return;
    const updated = { ...customCompetencies, [key]: [...current, newComp.trim()] };
    setCustomCompetencies(updated);
    localStorage.setItem('narasi_rapor_custom_competencies', JSON.stringify(updated));
    setNewCompInput('');
  };

  const removeCustomCompetency = (subjectName: string, compToRemove: string) => {
    const key = `${level}-${studentClass}-${subjectName}`;
    const current = customCompetencies[key] || [];
    const updated = { 
      ...customCompetencies, 
      [key]: current.filter(c => c !== compToRemove) 
    };
    setCustomCompetencies(updated);
    localStorage.setItem('narasi_rapor_custom_competencies', JSON.stringify(updated));
  };

  // Assessment Helpers
  const addAssessment = () => {
    setAssessments([...assessments, { id: crypto.randomUUID(), goal: '', mastery: 'Baik' }]);
  };

  const removeAssessment = (id: string) => {
    setAssessments(assessments.filter(a => a.id !== id));
  };

  const updateAssessment = (id: string, updates: Partial<AssessmentEntry>) => {
    setAssessments(assessments.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  // Memoized curriculum data
  const currentFase = useMemo(() => {
    if (level !== 'SD' || !studentClass) return null;
    return SD_DATA.fase_data.find(f => f.fase === (studentClass <= 2 ? 'A' : studentClass <= 4 ? 'B' : 'C'));
  }, [level, studentClass]);

  const availableSubjects = useMemo(() => {
    let base: string[] = [];
    if (level === 'SD' && currentFase) {
      base = [...currentFase.mata_pelajaran, ...SD_DATA.mapel_pilihan_seni, ...SD_DATA.mapel_umum_semua_fase].map(s => s.nama);
    }
    const custom = customSubjects[`${level}-${studentClass}`] || [];
    return [...new Set([...base, ...custom])];
  }, [level, studentClass, currentFase, customSubjects]);

  const availableCompetencies = useMemo(() => {
    if (!subject) return [];
    let base: string[] = [];
    if (level === 'SD') {
      let found = currentFase?.mata_pelajaran.find(s => s.nama === subject) || 
                  SD_DATA.mapel_pilihan_seni.find(s => s.nama === subject) || 
                  SD_DATA.mapel_umum_semua_fase.find(s => s.nama === subject);
      base = found?.kompetensi || [];
    }
    const custom = customCompetencies[`${level}-${studentClass}-${subject}`] || [];
    return [...new Set([...base, ...custom])];
  }, [level, subject, studentClass, currentFase, customCompetencies]);

  // Reset logic
  useEffect(() => {
    setAssessments([]);
  }, [subject]);

  useEffect(() => {
    setSubject('');
  }, [studentClass]);

  // Replacement Engine
  const formatList = (list: string[]) => {
    if (list.length === 0) return '';
    if (list.length === 1) return list[0];
    if (list.length === 2) return `${list[0]} dan ${list[1]}`;
    const last = list[list.length - 1];
    const rest = list.slice(0, -1).join(', ');
    return `${rest}, dan ${last}`;
  };

  const getReplacementValue = (placeholder: string, isHtml: boolean = false) => {
    const wrap = (val: string) => isHtml ? `<strong>${val}</strong>` : val;
    
    switch (placeholder) {
      case PLACEHOLDERS.NAMA: return wrap(name || '[NAMA]');
      case PLACEHOLDERS.MAPEL: return wrap(subject || '[MAPEL]');
      case PLACEHOLDERS.NILAI: return wrap('[NILAI]');
      case PLACEHOLDERS.KELAS: return wrap(studentClass.toString() || '[KELAS]');
      case PLACEHOLDERS.FASE: return wrap(currentFase?.fase || '[FASE]');
      case PLACEHOLDERS.KUASAI: 
        return wrap(masteredList.length > 0 ? formatList(masteredList) : '[KOMPETENSI_KUASAI]');
      case PLACEHOLDERS.BIMBINGAN: 
        return wrap(guidanceList.length > 0 ? formatList(guidanceList) : 'materi yang diajarkan');
      default: return placeholder;
    }
  };

  const performReplacement = (text: string, isHtml: boolean = false) => {
    let result = text;
    // Replace placeholders with specific values
    Object.values(PLACEHOLDERS).forEach(p => {
      const val = getReplacementValue(p, isHtml);
      result = result.replace(new RegExp('\\' + p, 'g'), val);
    });
    return result;
  };

  useEffect(() => {
    setFinalNarrative(performReplacement(draftNarrative, true));
  }, [draftNarrative, name, subject, studentClass, masteredList, guidanceList, currentFase]);

  // Mechanism 2: Heuristic Auto-generate
  const generateAutomaticNarrative = () => {
    const randomItem = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];
    
    // Choose status based on presence of mastered items
    const hasMastered = masteredList.length > 0;
    
    let text = '';
    
    if (hasMastered) {
      text = `${randomItem([
        "Ananda [NAMA] menunjukkan kemampuan yang mumpuni dalam hal [KUASAI].",
        "Dalam mata pelajaran [MAPEL], [NAMA] terlihat sangat menonjol pada kompetensi [KUASAI].",
        "Perkembangan belajar [NAMA] pada [MAPEL] menunjukkan hasil yang sangat memuaskan, terutama dalam [KUASAI]."
      ])} `;
    } else {
      text = `${randomItem([
        "Ananda [NAMA] sedang berproses untuk memahami materi yang diajarkan dalam [MAPEL].",
        "[NAMA] telah mulai mengenal konsep dasar [MAPEL], meskipun masih memerlukan dorongan lebih lanjut.",
        "Dalam pembelajaran [MAPEL], [NAMA] menunjukkan upaya untuk berkembang di berbagai aspek."
      ])} `;
    }

    text += `${randomItem(SENTENCE_FRAGMENTS.connectors)} `;
    
    if (guidanceList.length > 0) {
      text += `${randomItem(SENTENCE_FRAGMENTS.guidance_sections)} `;
    }
    
    text += `${randomItem(SENTENCE_FRAGMENTS.closings)}`;
    
    setDraftNarrative(text);
  };

  const saveCustomTemplate = () => {
    if (!draftNarrative || !tempLabel) return;

    const newTemplate = {
      id: crypto.randomUUID(),
      category: tempLabel,
      text: draftNarrative
    };
    const updated = [...customTemplates, newTemplate];
    setCustomTemplates(updated);
    localStorage.setItem('narasi_rapor_custom_templates', JSON.stringify(updated));
    setShowSaveDialog(false);
    setTempLabel('');
  };

  const copyToClipboard = (text: string, setCopied: (v: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyRichText = async (html: string, plainText: string, setCopied: (v: boolean) => void) => {
    try {
      const blobHtml = new Blob([html], { type: 'text/html' });
      const blobText = new Blob([plainText], { type: 'text/plain' });
      const data = [new ClipboardItem({
        'text/html': blobHtml,
        'text/plain': blobText
      })];
      await navigator.clipboard.write(data);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      navigator.clipboard.writeText(plainText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-[#1A1A1A] font-sans selection:bg-teal-100 p-4">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-teal-600 rounded-2xl flex items-center justify-center text-white">
              <GraduationCap size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-none">
                Narasi Rapor <span className="text-teal-600">Pintar</span>
              </h1>
              <p className="text-gray-400 text-sm font-medium mt-1">
               by <a className="text-teal-600 underline" href="https://instagram.com/insuladev.official" target="_blank">insuladev.official</a>
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              disabled={students.length === 0}
              onClick={exportToExcel}
              className="px-4 py-2 bg-teal-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-teal-700 transition-all shadow-sm disabled:opacity-50"
            >
              <Download size={16} /> Ekspor Excel
            </button>
          </div>
        </header>

        <main className="border border-gray-300 rounded-2xl overflow-hidden bg-white">
          {/* Row 1: Headers */}
          <div className="hidden md:grid md:grid-cols-3 border-b border-gray-200 bg-gray-50/50">
            <div className="p-4 flex items-center gap-2 border-r border-gray-200 text-gray-700 text-sm font-bold">
              <ClipboardList size={18} className="text-teal-600" /> Data Masukan
            </div>
            <div className="p-4 flex justify-between items-center border-r border-gray-200">
              <div className="flex items-center gap-2 font-bold text-gray-700 text-sm">
                <Type size={18} className="text-teal-600" /> Template
              </div>
              <div className="flex gap-1">
                <button onClick={() => setShowSaveDialog(true)} title="Simpan sebagai template kustom" className="p-2 hover:bg-white rounded-lg text-teal-600 transition-all"><Save size={16} /></button>
                <button onClick={() => copyToClipboard(draftNarrative, setIsCopiedDraft)} className="p-2 hover:bg-white rounded-lg text-gray-400 transition-all">
                  {isCopiedDraft ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
                </button>
              </div>
            </div>
            <div className="p-4 flex justify-between items-center">
              <div className="flex items-center gap-2 font-bold text-gray-700 text-sm">
                <Check size={18} className="text-teal-600" /> Hasil
              </div>
              <button 
                onClick={() => copyRichText(
                  `<p style="font-family: serif; font-size: 14pt;">${finalNarrative}</p>`, 
                  performReplacement(draftNarrative, false), 
                  setIsCopiedFinal
                )} 
                className="p-2 hover:bg-teal-50 rounded-lg text-teal-600 transition-all"
              >
                {isCopiedFinal ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
              </button>
            </div>
          </div>

          {/* Row 2: Content Panels */}
          <div className="grid grid-cols-1 md:grid-cols-3 min-h-[700px]">
            {/* Panel 1: Inputs */}
            <div className="md:border-r border-gray-200 flex flex-col">
              <div className="md:hidden p-4 bg-gray-50 border-b border-gray-200 flex items-center gap-2 text-sm font-bold text-gray-700">
                <ClipboardList size={16} className="text-teal-600" /> Data Masukan
              </div>
              <div className="p-4 space-y-6 flex-1">
                {/* 1. Nama Siswa */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] flex items-center gap-1.5"><User size={12} /> Nama Siswa</label>
                    <button 
                      onClick={() => setShowImportDialog(true)}
                      className="text-[9px] text-teal-600 font-bold hover:underline"
                    >
                      {students.length > 0 ? 'Edit Daftar' : '+ Impor'}
                    </button>
                  </div>
                  {students.length > 0 ? (
                    <div className="relative">
                      <select 
                        value={selectedStudentIdx} 
                        onChange={e => handleStudentChange(e.target.value === '' ? '' : Number(e.target.value))}
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none appearance-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-500 transition-all font-medium text-sm pr-10"
                      >
                        <option value="">Pilih Siswa</option>
                        {students.map((s, idx) => (
                          <option key={idx} value={idx}>{s}</option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <ChevronDown size={16} />
                      </div>
                    </div>
                  ) : (
                    <div 
                      onClick={() => setShowImportDialog(true)}
                      className="w-full px-4 py-3 bg-gray-50 border border-dashed border-gray-300 rounded-xl text-center cursor-pointer hover:border-teal-400 group transition-all"
                    >
                      <p className="text-xs text-gray-400 group-hover:text-teal-600 font-medium italic">Belum ada daftar siswa. Klik untuk impor.</p>
                    </div>
                  )}
                </div>

                {/* 2. Jenjang */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] flex items-center gap-1.5"><School size={12} /> Jenjang</label>
                    <button 
                      onClick={() => setShowLevelManager(true)}
                      className="text-[9px] text-teal-600 font-bold hover:underline"
                    >
                      + Custom
                    </button>
                  </div>
                  <div className="relative">
                    <select value={level} onChange={e => { setLevel(e.target.value); setStudentClass(''); }} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none appearance-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-500 transition-all font-medium text-sm pr-10">
                      {allLevels.map(j => (
                        <option key={j.id} value={j.id}>
                          {j.name}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                      <ChevronDown size={16} />
                    </div>
                  </div>
                </div>

                {/* 3. Kelas */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] flex items-center gap-1.5"><History size={12} /> Kelas</label>
                  {level === 'SD' ? (
                    <div className="relative">
                      <select 
                        value={studentClass} 
                        onChange={e => setStudentClass(Number(e.target.value))} 
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none appearance-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-500 transition-all font-medium text-sm disabled:opacity-50 pr-10"
                      >
                        <option value="">Pilih Kelas</option>
                        {[1,2,3,4,5,6].map(k => <option key={k} value={k}>Kelas {k}</option>)}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <ChevronDown size={16} />
                      </div>
                    </div>
                  ) : (
                    <input 
                      value={studentClass}
                      onChange={e => setStudentClass(e.target.value)}
                      placeholder="Masukkan kelas (misal: 7, 10, X, dst...)"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-500 transition-all font-medium text-sm"
                    />
                  )}
                </div>

                {/* 4. Mapel */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] flex items-center gap-1.5"><BookOpen size={12} /> Mata Pelajaran</label>
                    <button 
                      disabled={!studentClass}
                      onClick={() => setShowSubjectManager(true)}
                      className="text-[9px] text-teal-600 font-bold hover:underline disabled:opacity-30 disabled:no-underline"
                    >
                      + Custom
                    </button>
                  </div>
                  <div className="relative">
                    <select 
                      disabled={!studentClass && level === 'SD'} 
                      value={subject} 
                      onChange={e => setSubject(e.target.value)} 
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none disabled:opacity-50 appearance-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-500 transition-all font-medium text-sm pr-10"
                    >
                      <option value="">Pilih Mapel</option>
                      {availableSubjects.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                      <ChevronDown size={16} />
                    </div>
                  </div>
                </div>

                {/* 5. Target Pembelajaran */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] flex items-center gap-1.5">
                      <Star size={12} className="text-teal-600" /> Target Pembelajaran
                    </label>
                    <div className="flex gap-2">
                      <button 
                        disabled={!subject}
                        onClick={addAssessment}
                        className="flex-1 py-3 bg-teal-100 text-teal-800 text-[11px] font-black uppercase tracking-wider rounded-xl hover:bg-teal-200 transition-colors disabled:opacity-50"
                      >
                        + Tambahkan
                      </button>
                      <button 
                        disabled={!subject}
                        onClick={() => setShowCustomManager(true)}
                        className="flex-1 py-3 border border-teal-200 text-teal-700 text-[11px] font-black uppercase tracking-wider rounded-xl hover:bg-teal-50 transition-colors disabled:opacity-50"
                      >
                        + Custom
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                    {assessments.length === 0 ? (
                      <div className="p-4 border-2 border-dashed border-gray-300 rounded-xl text-center">
                        <p className="text-[11px] text-gray-400 italic">Klik tombol di atas untuk menambah target.</p>
                      </div>
                    ) : (
                      <AnimatePresence initial={false}>
                        {assessments.map((entry) => (
                          <motion.div 
                            key={entry.id}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-gray-50/50 p-4 rounded-xl border border-gray-100 relative group"
                          >
                            <button 
                              onClick={() => removeAssessment(entry.id)}
                              className="absolute -right-1.5 -top-1.5 w-5 h-5 bg-white border border-gray-200 text-gray-400 hover:text-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all z-10"
                            >
                              <X size={10} />
                            </button>
                            
                            <div className="space-y-3">
                              <select 
                                value={entry.goal}
                                onChange={e => updateAssessment(entry.id, { goal: e.target.value })}
                                className="w-full text-xs font-semibold bg-transparent outline-none text-gray-700 leading-relaxed border-b border-gray-200 pb-1.5 focus:border-teal-500 transition-colors cursor-pointer"
                              >
                                <option value="">-- Pilih Kompetensi --</option>
                                {availableCompetencies.map(c => (
                                  <option key={c} value={c}>{c}</option>
                                ))}
                              </select>

                              <div className="flex gap-1.5">
                                {MASTERY_LEVELS.map(level => (
                                  <button
                                    key={level.value}
                                    onClick={() => updateAssessment(entry.id, { mastery: level.value })}
                                    className={`flex-1 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-[0.05em] transition-all border ${
                                      entry.mastery === level.value 
                                        ? 'bg-teal-600 border-teal-600 text-white shadow-sm' 
                                        : 'bg-white border-gray-200 text-gray-400 hover:border-teal-200'
                                    }`}
                                  >
                                    {level.label.split(' ')[0]}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    )}
                  </div>
                </div>
                
                <div className="pt-4 space-y-3">
                  <button 
                    onClick={() => setShowTemplateSelector(true)}
                    className="w-full py-4 bg-white border border-teal-600 text-teal-600 text-sm font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-teal-50 transition-colors"
                  >
                    <Layout size={18} /> Pilih Template
                  </button>
                  <button 
                    onClick={generateAutomaticNarrative}
                    className="w-full py-4 bg-teal-600 text-white text-sm font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-teal-700 transition-colors"
                  >
                    <Sparkles size={18} /> Susun Otomatis
                  </button>
                </div>
              </div>
            </div>

            {/* Panel 2: Draft */}
            <div className="md:border-r border-gray-200 flex flex-col h-full">
              <div className="md:hidden p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center text-sm font-bold text-gray-700">
                <div className="flex items-center gap-2"><Type size={16} className="text-teal-600" /> Draft</div>
                <div className="flex gap-2">
                  <button onClick={() => setShowSaveDialog(true)} className="p-1 text-teal-600"><Save size={14} /></button>
                  <button onClick={() => copyToClipboard(draftNarrative, setIsCopiedDraft)} className="p-1 text-gray-400"><Copy size={14} /></button>
                </div>
              </div>
              <textarea 
                value={draftNarrative} 
                onChange={e => setDraftNarrative(e.target.value)}
                placeholder="Susun kerangka narasi di sini..."
                className="flex-1 p-4 text-gray-600 leading-[1.8] outline-none resize-none font-mono text-sm bg-gray-50/10 custom-scrollbar"
              />
            </div>

            {/* Panel 3: Result */}
            <div className="flex flex-col h-full">
              <div className="md:hidden p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center text-sm font-bold text-gray-700">
                <div className="flex items-center gap-2"><Files size={16} className="text-teal-600" /> Hasil Akhir</div>
                <button onClick={() => copyRichText(`<p>${finalNarrative}</p>`, performReplacement(draftNarrative, false), setIsCopiedFinal)} className="p-1 text-teal-600"><Copy size={14} /></button>
              </div>
              <div 
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => setFinalNarrative(e.currentTarget.innerHTML)}
                dangerouslySetInnerHTML={{ __html: finalNarrative }}
                className="flex-1 p-4 text-gray-800 leading-[2] outline-none font-serif text-xl bg-white custom-scrollbar border-t md:border-t-0 border-gray-100"
              />
            </div>
          </div>
        </main>
      </div>

      {/* Modal Level Manager */}
      <AnimatePresence>
        {showLevelManager && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-md overflow-hidden flex flex-col border border-gray-200 shadow-2xl"
            >
              <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <div>
                  <h2 className="text-sm font-bold text-gray-900 italic">Manage Jenjang</h2>
                  <p className="text-[10px] text-teal-600 font-bold uppercase tracking-widest">Kustomisasi Jenjang Pendidikan</p>
                </div>
                <button onClick={() => setShowLevelManager(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Tambah Jenjang Baru</label>
                  <div className="flex gap-2">
                    <input 
                      autoFocus
                      value={newLevelInput}
                      onChange={e => setNewLevelInput(e.target.value)}
                      placeholder="Misal: SMP, SMA, SMK, Kursus..."
                      className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-500 transition-all"
                      onKeyDown={e => e.key === 'Enter' && addCustomLevel(newLevelInput)}
                    />
                    <button 
                      onClick={() => addCustomLevel(newLevelInput)}
                      className="bg-teal-600 text-white p-2 rounded-xl hover:bg-teal-700 transition-colors"
                    >
                      <Check size={18} />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Daftar Jenjang Custom</label>
                  <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar space-y-2">
                    {customLevels.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-[11px] text-gray-400 italic">Belum ada jenjang custom.</p>
                      </div>
                    ) : (
                      customLevels.map(l => (
                        <div key={l.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 group">
                          <span className="text-xs text-gray-600 font-medium">{l.name}</span>
                          <button 
                            onClick={() => removeCustomLevel(l.id)}
                            className="text-red-300 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-gray-50 border-t border-gray-100 text-center">
                <button 
                  onClick={() => setShowLevelManager(false)}
                  className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-teal-600 transition-colors"
                >
                  Tutup Dialog
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Subject Manager */}
      <AnimatePresence>
        {showSubjectManager && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-md overflow-hidden flex flex-col border border-gray-200 shadow-2xl"
            >
              <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <div>
                  <h2 className="text-sm font-bold text-gray-900 italic">Manage Mata Pelajaran</h2>
                  <p className="text-[10px] text-teal-600 font-bold uppercase tracking-widest">{level} Kelas {studentClass}</p>
                </div>
                <button onClick={() => setShowSubjectManager(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Tambah Mapel Baru</label>
                  <div className="flex gap-2">
                    <input 
                      autoFocus
                      value={newSubjectInput}
                      onChange={e => setNewSubjectInput(e.target.value)}
                      placeholder="Misal: Bahasa Perancis, Coding, dll..."
                      className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-500 transition-all"
                      onKeyDown={e => e.key === 'Enter' && addCustomSubject(newSubjectInput)}
                    />
                    <button 
                      onClick={() => addCustomSubject(newSubjectInput)}
                      className="bg-teal-600 text-white p-2 rounded-xl hover:bg-teal-700 transition-colors"
                    >
                      <Check size={18} />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Daftar Mapel Custom</label>
                  <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar space-y-2">
                    {(customSubjects[`${level}-${studentClass}`] || []).length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-[11px] text-gray-400 italic">Belum ada mapel custom untuk kelas ini.</p>
                      </div>
                    ) : (
                      (customSubjects[`${level}-${studentClass}`] || []).map(s => (
                        <div key={s} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 group">
                          <span className="text-xs text-gray-600 font-medium">{s}</span>
                          <button 
                            onClick={() => removeCustomSubject(s)}
                            className="text-red-300 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-gray-50 border-t border-gray-100 text-center">
                <button 
                  onClick={() => setShowSubjectManager(false)}
                  className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-teal-600 transition-colors"
                >
                  Tutup Dialog
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Target Manager */}
      <AnimatePresence>
        {showCustomManager && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-md overflow-hidden flex flex-col border border-gray-200 shadow-2xl"
            >
              <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <div>
                  <h2 className="text-sm font-bold text-gray-900 italic">Manage Kompetensi</h2>
                  <p className="text-[10px] text-teal-600 font-bold uppercase tracking-widest">{subject} Kelas {studentClass}</p>
                </div>
                <button onClick={() => setShowCustomManager(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Tambah Baru</label>
                  <div className="flex gap-2">
                    <input 
                      value={newCompInput}
                      onChange={e => setNewCompInput(e.target.value)}
                      placeholder="Masukkan kompetensi..."
                      className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-500 transition-all"
                      onKeyDown={e => e.key === 'Enter' && addCustomCompetency(subject, newCompInput)}
                    />
                    <button 
                      onClick={() => addCustomCompetency(subject, newCompInput)}
                      className="bg-teal-600 text-white p-2 rounded-xl hover:bg-teal-700 transition-colors"
                    >
                      <Check size={18} />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Lihat/Hapus Data Custom</label>
                  <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar space-y-2">
                    {(customCompetencies[`${level}-${studentClass}-${subject}`] || []).length === 0 ? (
                      <p className="text-[11px] text-gray-400 italic text-center py-8">Belum ada data kompetensi custom.</p>
                    ) : (
                      (customCompetencies[`${level}-${studentClass}-${subject}`] || []).map(c => (
                        <div key={c} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 group">
                          <span className="text-xs text-gray-600">{c}</span>
                          <button 
                            onClick={() => removeCustomCompetency(subject, c)}
                            className="text-red-300 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-gray-50 border-t border-gray-100 text-center">
                <button 
                  onClick={() => setShowCustomManager(false)}
                  className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-teal-600 transition-colors"
                >
                  Tutup Dialog
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showTemplateSelector && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col border border-gray-200"
            >
              <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 italic">Template Pilihan</h2>
                  <p className="text-xs text-gray-400 font-medium">Pilih kerangka narasi yang sesuai</p>
                </div>
                <button onClick={() => setShowTemplateSelector(false)} className="text-gray-400 hover:text-gray-600"><X /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
                {/* Default Templates */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black text-gray-300 uppercase tracking-[0.2em]">Saran Berdasarkan Nilai</h3>
                  <div className="grid gap-3">
                    {TEMPLATES.map(t => (
                      <div 
                        key={t.id} 
                        onClick={() => { setDraftNarrative(t.text); setShowTemplateSelector(false); }}
                        className="p-4 rounded-2xl border border-gray-100 hover:border-teal-400 hover:bg-teal-50/30 cursor-pointer transition-all group"
                      >
                        <span className="px-2 py-0.5 rounded-full bg-gray-100 text-[10px] font-bold text-gray-500 group-hover:bg-teal-100 group-hover:text-teal-700">{t.category}</span>
                        <p className="mt-2 text-sm text-gray-600 line-clamp-2 leading-relaxed">{t.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Custom Templates */}
                {customTemplates.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-black text-gray-300 uppercase tracking-[0.2em]">Template Kustom Anda</h3>
                    <div className="grid gap-3">
                      {customTemplates.map(t => (
                        <div key={t.id} className="relative group">
                          <div 
                            onClick={() => { setDraftNarrative(t.text); setShowTemplateSelector(false); }}
                            className="p-4 rounded-2xl border border-gray-100 hover:border-amber-400 hover:bg-amber-50/30 cursor-pointer transition-all pr-12"
                          >
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-[10px] font-bold text-amber-700">Kustom</span>
                            <p className="mt-2 text-sm text-gray-600 line-clamp-2 leading-relaxed">{t.text}</p>
                          </div>
                          <button 
                            onClick={() => {
                              const updated = customTemplates.filter(ct => ct.id !== t.id);
                              setCustomTemplates(updated);
                              localStorage.setItem('narasi_rapor_custom_templates', JSON.stringify(updated));
                            }} 
                            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-red-300 hover:text-red-500 group-hover:block hidden"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}

        {showSaveDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-md p-4 border border-gray-200"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 italic flex items-center gap-2">
                  <Save size={20} className="text-teal-600" /> Simpan Template
                </h2>
                <button onClick={() => setShowSaveDialog(false)} className="text-gray-400 hover:text-gray-600"><X /></button>
              </div>
              
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase text-gray-400 tracking-wider">Label / Kategori</label>
                  <input 
                    autoFocus
                    value={tempLabel}
                    onChange={e => setTempLabel(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && saveCustomTemplate()}
                    placeholder="Misal: Proyek IPAS, Karakter, dll..."
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium"
                  />
                </div>

                <div className="p-4 bg-teal-50 rounded-xl border border-teal-100">
                  <p className="text-[10px] font-bold text-teal-700 uppercase tracking-widest mb-2 flex items-center gap-1.5"><Files size={10} /> Preview Kerangka</p>
                  <p className="text-xs text-teal-800 line-clamp-3 leading-relaxed opacity-70 italic">"{draftNarrative}"</p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={() => setShowSaveDialog(false)}
                    className="flex-1 py-3 border border-gray-200 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Batal
                  </button>
                  <button 
                    onClick={saveCustomTemplate}
                    disabled={!tempLabel}
                    className="flex-1 py-3 bg-teal-600 text-white font-bold rounded-xl hover:bg-teal-700 transition-colors disabled:opacity-50"
                  >
                    Simpan Sekarang
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {showImportDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-lg overflow-hidden flex flex-col border border-gray-200 shadow-2xl"
            >
              <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <div className="flex items-center gap-2">
                  <UserPlus className="text-teal-600" size={20} />
                  <div>
                    <h2 className="text-sm font-bold text-gray-900">Impor Daftar Nama</h2>
                    <p className="text-[10px] text-gray-400 font-medium">Masukkan nama siswa baris demi baris</p>
                  </div>
                </div>
                <button onClick={() => setShowImportDialog(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Data Nama (Satu baris satu nama)</label>
                  <textarea 
                    autoFocus
                    value={bulkImportText}
                    onChange={e => setBulkImportText(e.target.value)}
                    placeholder="Aditya Pratama&#10;Budi Santoso&#10;Citra Lestari..."
                    className="w-full h-64 p-4 bg-gray-50 border border-gray-200 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-500 transition-all resize-none font-mono"
                  />
                  <div className="flex justify-between items-center px-1">
                    <p className="text-[10px] text-gray-400">Total terdeteksi: <span className="font-bold text-teal-600">{bulkImportText.split('\n').filter(s => s.trim()).length}</span> orang</p>
                    <button 
                      onClick={() => setBulkImportText('')}
                      className="text-[10px] text-red-400 hover:text-red-500 font-bold uppercase transition-colors"
                    >
                      Bersihkan
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-gray-50 border-t border-gray-100 flex gap-3">
                <button 
                  onClick={() => setShowImportDialog(false)}
                  className="flex-1 py-3 border border-gray-200 text-gray-600 font-bold text-sm rounded-xl hover:bg-white transition-all"
                >
                  Batal
                </button>
                <button 
                  onClick={importStudents}
                  className="flex-1 py-3 bg-teal-600 text-white font-bold text-sm rounded-xl hover:bg-teal-700 shadow-lg shadow-teal-600/20 transition-all"
                >
                  Impor {bulkImportText.split('\n').filter(s => s.trim()).length} Siswa
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="mt-20 py-8 border-t border-gray-300 text-center">
        <p className="text-sm text-gray-400 text-center">
          Dibuat khusus untuk <span className="text-gray-600 font-semibold">Guru Indonesia</span>
        </p>
      </footer>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Crimson+Pro:ital,wght@0,400..900;1,400..900&family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap');
        
        .font-sans { font-family: 'Inter', sans-serif; }
        .font-serif { font-family: 'Crimson Pro', serif; }
        
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #E5E7EB;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #D1D5DB;
        }
      `}</style>
    </div>
  );
}

