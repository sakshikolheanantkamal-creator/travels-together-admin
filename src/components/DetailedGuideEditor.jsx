import React, { useState } from 'react';
import { Save, Trash2, Plus, ChevronDown, ChevronUp, Upload, ImageIcon } from 'lucide-react';

const DetailedGuideEditor = ({ guide, idx, data, setData, handleUpdate, handleDelete, handleImageUpload, getImageUrl }) => {
  const [expandedSections, setExpandedSections] = useState({
    basic: true,
    quickOverview: false,
    sections: false,
    faqs: false
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const updateGuide = (fieldOrObj, value) => {
    const newData = [...data];
    if (typeof fieldOrObj === 'object' && fieldOrObj !== null) {
      newData[idx] = { ...newData[idx], ...fieldOrObj };
    } else {
      newData[idx] = { ...newData[idx], [fieldOrObj]: value };
    }
    setData(newData);
  };

  // Initialize arrays if they don't exist
  if (!guide.quickOverview) guide.quickOverview = [];
  if (!guide.sections) guide.sections = [];
  if (!guide.faqs) guide.faqs = [];

  return (
    <div className="p-8 bg-slate-50/50 rounded-3xl border border-slate-100 hover:bg-white hover:shadow-xl hover:border-indigo-100 transition-all">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Image Column */}
        <div className="space-y-4">
          <label className="text-xs font-bold text-slate-400 uppercase">Cover Image</label>
          <div className="relative aspect-video rounded-2xl overflow-hidden border-2 border-slate-200 bg-slate-100 group/img">
            {guide.heroImage ? (
              <img src={getImageUrl(guide.heroImage)} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300">
                <ImageIcon size={48} />
              </div>
            )}
            <label className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer z-10">
              <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center text-indigo-600 mb-3 shadow-xl">
                <Upload size={24} />
              </div>
              <span className="text-white text-xs font-bold uppercase tracking-wider">Upload Image</span>
              <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, (url) => {
                updateGuide('heroImage', url);
              })} />
            </label>
          </div>
        </div>

        {/* Content Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Action Buttons */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <h3 className="text-lg font-bold text-slate-700">Guide Details</h3>
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  if (guide.id) {
                    handleUpdate(guide, guide.id);
                  } else {
                    const guideToCreate = { ...guide, id: Date.now().toString() };
                    handleUpdate(guideToCreate);
                  }
                }}
                className="p-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all shadow-md"
                title="Save Changes"
              >
                <Save size={18} />
              </button>
              <button 
                onClick={() => {
                  if (window.confirm('Are you sure you want to delete this guide?')) {
                    if (guide.id) {
                      handleDelete(guide.id);
                    } else {
                      const newData = data.filter((_, i) => i !== idx);
                      setData(newData);
                    }
                  }
                }}
                className="p-3 bg-rose-500 text-white rounded-xl hover:bg-rose-600 transition-all shadow-md"
                title="Delete Guide"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>

          {/* BASIC INFO - Always Expanded */}
          <div className="space-y-4 bg-white p-6 rounded-2xl border border-slate-200">
            <button
              onClick={() => toggleSection('basic')}
              className="w-full flex items-center justify-between text-left"
            >
              <h4 className="text-sm font-bold text-slate-700 uppercase">Basic Information</h4>
              {expandedSections.basic ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>
            
            {expandedSections.basic && (
              <div className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">Country</label>
                    <input 
                      type="text" 
                      className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm"
                      placeholder="e.g., Norway"
                      defaultValue={guide.country || ''} 
                      onBlur={(e) => updateGuide('country', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">Guide Name</label>
                    <input 
                      type="text" 
                      className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm font-bold"
                      placeholder="e.g., Tromso Northern Lights"
                      defaultValue={guide.title} 
                      onBlur={(e) => {
                        updateGuide({
                          title: e.target.value,
                          slug: e.target.value.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '')
                        });
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">Short Description</label>
                  <input 
                    type="text" 
                    className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm"
                    placeholder="Brief description..."
                    defaultValue={guide.subtitle} 
                    onBlur={(e) => updateGuide('subtitle', e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">Region</label>
                    <select 
                      className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm"
                      value={guide.region || 'TRENDING'}
                      onChange={(e) => updateGuide('region', e.target.value)}
                    >
                      {['TRENDING', 'EUROPE', 'ASIA', 'NORTH AMERICA', 'SOUTH AMERICA', 'AFRICA', 'AUSTRALIA', 'ANTARCTICA'].map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">Category</label>
                    <select 
                      className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm"
                      value={guide.category || 'TRAVEL GUIDES'}
                      onChange={(e) => updateGuide('category', e.target.value)}
                    >
                      <option value="TRAVEL GUIDES">Travel Guides</option>
                      <option value="POPULAR">Popular</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">Intro Content (One paragraph per line)</label>
                  <textarea 
                    className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl h-24 text-sm resize-none"
                    placeholder="Write intro paragraphs..."
                    defaultValue={guide.intro?.join('\n')} 
                    onBlur={(e) => updateGuide('intro', e.target.value.split('\n').filter(p => p.trim()))}
                  />
                </div>
              </div>
            )}
          </div>

          {/* QUICK OVERVIEW */}
          <div className="space-y-4 bg-white p-6 rounded-2xl border border-slate-200">
            <button
              onClick={() => toggleSection('quickOverview')}
              className="w-full flex items-center justify-between text-left"
            >
              <h4 className="text-sm font-bold text-slate-700 uppercase">Quick Overview Cards</h4>
              {expandedSections.quickOverview ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>
            
            {expandedSections.quickOverview && (
              <div className="space-y-4 pt-4">
                {guide.quickOverview.map((card, cardIdx) => (
                  <div key={cardIdx} className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between mb-3">
                      <input
                        type="text"
                        className="flex-1 bg-white border border-slate-200 p-2 rounded-lg text-sm font-bold"
                        placeholder="Card Label"
                        defaultValue={card.label || card.title}
                        onBlur={(e) => {
                          const newOverview = [...guide.quickOverview];
                          newOverview[cardIdx] = { label: e.target.value, value: newOverview[cardIdx].value || newOverview[cardIdx].points || [] };
                          updateGuide('quickOverview', newOverview);
                        }}
                      />
                      <button
                        onClick={() => {
                          const newOverview = guide.quickOverview.filter((_, i) => i !== cardIdx);
                          updateGuide('quickOverview', newOverview);
                        }}
                        className="ml-2 p-2 text-rose-500 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <textarea
                      className="w-full bg-white border border-slate-200 p-2 rounded-lg text-sm h-20 resize-none"
                      placeholder="Points (one per line)"
                      defaultValue={(card.value || card.points || []).join('\n')}
                      onBlur={(e) => {
                        const newOverview = [...guide.quickOverview];
                        newOverview[cardIdx] = { label: newOverview[cardIdx].label || newOverview[cardIdx].title || '', value: e.target.value.split('\n').filter(p => p.trim()) };
                        updateGuide('quickOverview', newOverview);
                      }}
                    />
                  </div>
                ))}
                <button
                  onClick={() => {
                    const newOverview = [...guide.quickOverview, { label: 'New Card', value: [] }];
                    updateGuide('quickOverview', newOverview);
                  }}
                  className="w-full p-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-all text-sm font-bold"
                >
                  <Plus size={16} className="inline mr-2" />
                  Add Overview Card
                </button>
              </div>
            )}
          </div>

          {/* SECTIONS */}
          <div className="space-y-4 bg-white p-6 rounded-2xl border border-slate-200">
            <button
              onClick={() => toggleSection('sections')}
              className="w-full flex items-center justify-between text-left"
            >
              <h4 className="text-sm font-bold text-slate-700 uppercase">Content Sections</h4>
              {expandedSections.sections ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>
            
            {expandedSections.sections && (
              <div className="space-y-4 pt-4">
                <p className="text-xs text-slate-500">Add sections like "Best Time to Visit", "Activities", "What to Pack", etc.</p>
                {guide.sections.map((section, secIdx) => (
                  <div key={secIdx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <input
                        type="text"
                        className="flex-1 bg-white border border-slate-200 p-2 rounded-lg text-sm font-bold"
                        placeholder="Section Title (e.g., Best Time to Visit)"
                        defaultValue={section.title}
                        onBlur={(e) => {
                          const newSections = [...guide.sections];
                          newSections[secIdx] = { ...newSections[secIdx], title: e.target.value };
                          updateGuide('sections', newSections);
                        }}
                      />
                      <button
                        onClick={() => {
                          const newSections = guide.sections.filter((_, i) => i !== secIdx);
                          updateGuide('sections', newSections);
                        }}
                        className="ml-2 p-2 text-rose-500 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">Section Type</label>
                      <select
                        className="w-full bg-white border border-slate-200 p-2 rounded-lg text-sm"
                        value={section.cards ? 'cards' : section.list ? 'list' : 'text'}
                        onChange={(e) => {
                          const newSections = [...guide.sections];
                          const newSection = { title: section.title };
                          if (e.target.value === 'cards') {
                            newSection.cards = section.cards || [{ title: '', items: [] }];
                          } else if (e.target.value === 'list') {
                            newSection.list = section.list || [];
                          } else {
                            newSection.intro = section.intro || '';
                          }
                          newSections[secIdx] = newSection;
                          updateGuide('sections', newSections);
                        }}
                      >
                        <option value="cards">Cards (multiple sub-sections with bullet points)</option>
                        <option value="list">Simple List (bullet points)</option>
                        <option value="text">Text Paragraph</option>
                      </select>
                    </div>

                    {/* Cards Type */}
                    {section.cards && (
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase">Cards</label>
                        {section.cards.map((card, cardIdx) => (
                          <div key={cardIdx} className="p-3 bg-white rounded-lg border border-slate-200 space-y-2">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                className="flex-1 bg-slate-50 border border-slate-200 p-2 rounded text-xs font-bold"
                                placeholder="Card Title"
                                defaultValue={card.title}
                                onBlur={(e) => {
                                  const newSections = [...guide.sections];
                                  newSections[secIdx].cards[cardIdx].title = e.target.value;
                                  updateGuide('sections', newSections);
                                }}
                              />
                              <button
                                onClick={() => {
                                  const newSections = [...guide.sections];
                                  newSections[secIdx].cards = newSections[secIdx].cards.filter((_, i) => i !== cardIdx);
                                  updateGuide('sections', newSections);
                                }}
                                className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <textarea
                              className="w-full bg-slate-50 border border-slate-200 p-2 rounded text-xs h-16 resize-none"
                              placeholder="Items (one per line)"
                              defaultValue={card.items?.join('\n')}
                              onBlur={(e) => {
                                const newSections = [...guide.sections];
                                newSections[secIdx].cards[cardIdx].items = e.target.value.split('\n').filter(i => i.trim());
                                updateGuide('sections', newSections);
                              }}
                            />
                          </div>
                        ))}
                        <button
                          onClick={() => {
                            const newSections = [...guide.sections];
                            newSections[secIdx].cards.push({ title: '', items: [] });
                            updateGuide('sections', newSections);
                          }}
                          className="w-full p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 text-xs font-bold"
                        >
                          + Add Card
                        </button>
                      </div>
                    )}

                    {/* List Type */}
                    {section.list && (
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase">List Items</label>
                        <textarea
                          className="w-full bg-white border border-slate-200 p-2 rounded-lg text-sm h-24 resize-none"
                          placeholder="List items (one per line)"
                          defaultValue={section.list.join('\n')}
                          onBlur={(e) => {
                            const newSections = [...guide.sections];
                            newSections[secIdx].list = e.target.value.split('\n').filter(i => i.trim());
                            updateGuide('sections', newSections);
                          }}
                        />
                      </div>
                    )}

                    {/* Text Type */}
                    {!section.cards && !section.list && (
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase">Content</label>
                        <textarea
                          className="w-full bg-white border border-slate-200 p-2 rounded-lg text-sm h-20 resize-none"
                          placeholder="Section intro text..."
                          defaultValue={section.intro || ''}
                          onBlur={(e) => {
                            const newSections = [...guide.sections];
                            newSections[secIdx].intro = e.target.value;
                            updateGuide('sections', newSections);
                          }}
                        />
                      </div>
                    )}

                    {/* Optional Insight */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase">Insight (Optional)</label>
                      <textarea
                        className="w-full bg-white border border-slate-200 p-2 rounded-lg text-xs h-16 resize-none"
                        placeholder="Add an insight or note for this section..."
                        defaultValue={section.insight || ''}
                        onBlur={(e) => {
                          const newSections = [...guide.sections];
                          newSections[secIdx].insight = e.target.value;
                          updateGuide('sections', newSections);
                        }}
                      />
                    </div>
                  </div>
                ))}
                <button
                  onClick={() => {
                    const newSections = [...guide.sections, { title: 'New Section', cards: [{ title: '', items: [] }] }];
                    updateGuide('sections', newSections);
                  }}
                  className="w-full p-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-all text-sm font-bold"
                >
                  <Plus size={16} className="inline mr-2" />
                  Add Section
                </button>
              </div>
            )}
          </div>

          {/* FAQs */}
          <div className="space-y-4 bg-white p-6 rounded-2xl border border-slate-200">
            <button
              onClick={() => toggleSection('faqs')}
              className="w-full flex items-center justify-between text-left"
            >
              <h4 className="text-sm font-bold text-slate-700 uppercase">FAQs</h4>
              {expandedSections.faqs ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>
            
            {expandedSections.faqs && (
              <div className="space-y-4 pt-4">
                {guide.faqs.map((faq, faqIdx) => (
                  <div key={faqIdx} className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between mb-3">
                      <input
                        type="text"
                        className="flex-1 bg-white border border-slate-200 p-2 rounded-lg text-sm font-bold"
                        placeholder="Question"
                        defaultValue={faq.question}
                        onBlur={(e) => {
                          const newFaqs = [...guide.faqs];
                          newFaqs[faqIdx] = { ...newFaqs[faqIdx], question: e.target.value };
                          updateGuide('faqs', newFaqs);
                        }}
                      />
                      <button
                        onClick={() => {
                          const newFaqs = guide.faqs.filter((_, i) => i !== faqIdx);
                          updateGuide('faqs', newFaqs);
                        }}
                        className="ml-2 p-2 text-rose-500 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <textarea
                      className="w-full bg-white border border-slate-200 p-2 rounded-lg text-sm h-20 resize-none"
                      placeholder="Answer"
                      defaultValue={faq.answer}
                      onBlur={(e) => {
                        const newFaqs = [...guide.faqs];
                        newFaqs[faqIdx] = { ...newFaqs[faqIdx], answer: e.target.value };
                        updateGuide('faqs', newFaqs);
                      }}
                    />
                  </div>
                ))}
                <button
                  onClick={() => {
                    const newFaqs = [...guide.faqs, { question: '', answer: '' }];
                    updateGuide('faqs', newFaqs);
                  }}
                  className="w-full p-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-all text-sm font-bold"
                >
                  <Plus size={16} className="inline mr-2" />
                  Add FAQ
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailedGuideEditor;
