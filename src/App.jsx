import { useState, useEffect, useRef } from 'react'
// 그래프 도구 불러오기
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
// 데이터 불러오기 (aiChatData 추가됨!)
import { univData, majorDeepDive, majorOutlook, highSchoolStrategy, aiChatData } from './data'
// 스타일 불러오기
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState("univ");
  const [selectedUniv, setSelectedUniv] = useState(null);
  const [statMajor, setStatMajor] = useState("mech");

  // --- [기능 1] 체크리스트 (로컬스토리지 저장) ---
  const [checkedSubjects, setCheckedSubjects] = useState(() => {
    const saved = localStorage.getItem("myChecklist");
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem("myChecklist", JSON.stringify(checkedSubjects));
  }, [checkedSubjects]);

  const toggleCheck = (subjectName) => {
    setCheckedSubjects(prev => ({ ...prev, [subjectName]: !prev[subjectName] }));
  };

  // --- [기능 2] 🤖 AI 입시 멘토 (버튼 클릭 방식) ---
  const [chatMessages, setChatMessages] = useState([
    { 
      sender: "ai", 
      text: "안녕하세요! 기계·로봇공학 입시 멘토 AI입니다.\n아래 질문 버튼들을 눌러 궁금한 점을 확인해보세요! 👇" 
    }
  ]);
  const chatEndRef = useRef(null);

  // 버튼 클릭 핸들러
  const handleQuestionClick = (qData) => {
    // 1. 유저의 질문을 채팅창에 추가
    const userMsg = { sender: "user", text: qData.question };
    setChatMessages(prev => [...prev, userMsg]);

    // 2. AI 답변 (0.6초 뒤에 등장해서 자연스럽게)
    setTimeout(() => {
      const aiMsg = { sender: "ai", text: qData.answer };
      setChatMessages(prev => [...prev, aiMsg]);
    }, 600);
  };
  
  // 채팅 추가될 때 스크롤 자동 내리기
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);


  // --- [기능 3] 📝 포트폴리오 (PDF 인쇄 기능) ---
  const [portfolioText, setPortfolioText] = useState("");
  
  const handlePrint = () => {
    window.print();
  };

  // --- 통계용 변수 ---
  const currentStat = majorOutlook[statMajor];
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <div className="container">
      <header className="main-header no-print">
        <h1>⚙️ Mech & Bot 가이드</h1>
        <p>기계·로봇 공학도를 위한 <strong>High-End Strategy</strong></p>
      </header>

      {/* 탭 메뉴 */}
      <div className="tab-menu no-print">
        <button className={activeTab === "univ" ? "active" : ""} onClick={() => setActiveTab("univ")}>🏫 대학 분석</button>
        <button className={activeTab === "major" ? "active" : ""} onClick={() => setActiveTab("major")}>📊 학과 비교</button>
        <button className={activeTab === "school" ? "active" : ""} onClick={() => setActiveTab("school")}>🎓 고교 가이드</button>
        <button className={activeTab === "chat" ? "active" : ""} onClick={() => setActiveTab("chat")}>🤖 AI 멘토</button>
        <button className={activeTab === "portfolio" ? "active" : ""} onClick={() => setActiveTab("portfolio")}>📝 포트폴리오</button>
      </div>

      {/* [탭 1] 대학 분석 */}
      {activeTab === "univ" && (
        <div className="content-area">
          {!selectedUniv ? (
            <div className="univ-grid">
              {univData.map((univ) => (
                <div key={univ.id} className="univ-card" onClick={() => setSelectedUniv(univ)}>
                  <div className="univ-badge">Best</div>
                  <h3>{univ.name}</h3>
                  <p className="slogan">"{univ.slogan}"</p>
                  <div className="tags">{univ.tags.map((t, i) => <span key={i}>{t}</span>)}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="univ-detail">
              <button className="back-btn" onClick={() => setSelectedUniv(null)}>← 목록으로</button>
              <h2>{selectedUniv.name}</h2>
              <div className="benefit-box">
                <h3>💰 핵심 혜택</h3>
                <ul>
                  <li>{selectedUniv.benefit.money}</li>
                  <li>{selectedUniv.benefit.support}</li>
                  <li>{selectedUniv.benefit.special}</li>
                </ul>
              </div>
              <div className="strength-box"><h3>🔥 강점</h3><p>{selectedUniv.strength}</p></div>
            </div>
          )}
        </div>
      )}

      {/* [탭 2] 학과 비교 & 통계 */}
      {activeTab === "major" && (
        <div className="major-container">
          <div className="chart-section">
            <h2 className="section-title">📉 학과 전망 (2023 통계)</h2>
            <div className="stat-toggle">
              <button className={statMajor === "mech" ? "active" : ""} onClick={() => setStatMajor("mech")}>⚙️ 기계공학</button>
              <button className={statMajor === "robot" ? "active" : ""} onClick={() => setStatMajor("robot")}>🤖 로봇(기전)공학</button>
            </div>
            <div className="stat-dashboard">
              <div className="kpi-cards">
                <div className="kpi-card"><h4>취업률</h4><span className="value">{currentStat.stats.employment}</span></div>
                <div className="kpi-card"><h4>진학률</h4><span className="value">{currentStat.stats.advancement}</span></div>
                <div className="kpi-card"><h4>만족도</h4><span className="value">{currentStat.stats.satisfaction}</span></div>
              </div>
              <div className="charts-grid">
                <div className="chart-card">
                  <h3>💰 월급 분포 (만원)</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={currentStat.salary}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} /><RechartsTooltip /><Bar dataKey="value" fill={currentStat.color} /></BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="chart-card">
                  <h3>🏢 진출 분야</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie data={currentStat.jobs} cx="50%" cy="50%" innerRadius={40} outerRadius={80} fill="#8884d8" paddingAngle={5} dataKey="value" label>
                        {currentStat.jobs.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                      </Pie>
                      <Legend iconSize={10} layout="vertical" verticalAlign="middle" align="right" />
                      <RechartsTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
          <div className="major-comparison">
            {majorDeepDive.map((major) => (
              <div key={major.id} className="major-card">
                <h2>{major.title}</h2>
                <div className="curriculum-box"><ul>{major.curriculum.map((curr, i) => (<li key={i}><strong>{curr.subject}</strong> {curr.detail}</li>))}</ul></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* [탭 3] 고교 가이드 */}
      {activeTab === "school" && (
        <div className="school-guide">
          <div className="guide-intro">
            <h2>🎒 공학도 필수 과목 체크</h2>
            <p>서울대 및 주요 공대 권장 과목입니다. 이수한 과목을 체크하세요!</p>
          </div>
          <div className="subject-grid">
            {highSchoolStrategy.map((section, idx) => (
              <div key={idx} className="subject-card">
                <div className="card-header"><h3>{section.category}</h3><span className="importance">{section.importance}</span></div>
                <div className="checklist">
                  {section.subjects.map((sub, sIdx) => (
                    <div key={sIdx} className={`check-item ${checkedSubjects[sub.name] ? 'checked' : ''}`} onClick={() => toggleCheck(sub.name)}>
                      <div className="checkbox">{checkedSubjects[sub.name] ? "✅" : "⬜"}</div>
                      <div className="sub-info"><strong>{sub.name}</strong><span>{sub.reason}</span></div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* [탭 4] 🤖 AI 입시 멘토 (버튼 클릭형으로 변경됨) */}
      {activeTab === "chat" && (
        <div className="chat-container">
          <div className="chat-window">
            {chatMessages.map((msg, idx) => (
              <div key={idx} className={`message-bubble ${msg.sender}`}>
                <div className="bubble-content">
                  {msg.sender === "ai" && <span className="avatar">🤖</span>}
                  {/* 줄바꿈 문자(\n)를 인식하도록 스타일 추가 */}
                  <p style={{ whiteSpace: "pre-line" }}>{msg.text}</p>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          
          {/* 입력창 대신 질문 선택 버튼 영역 */}
          <div className="chat-selection-area">
            <p className="selection-title">💡 궁금한 질문을 선택해보세요</p>
            <div className="question-chips">
              {aiChatData.map((data) => (
                <button 
                  key={data.id} 
                  className="chip-btn" 
                  onClick={() => handleQuestionClick(data)}
                >
                  <span className="chip-category">{data.category}</span>
                  {data.question}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* [탭 5] 📝 나만의 세특 포트폴리오 */}
      {activeTab === "portfolio" && (
        <div className="portfolio-container">
          <div className="portfolio-paper">
            <h2 className="print-title">📄 나의 공학 탐구 보고서</h2>
            <div className="portfolio-info">
              <p><strong>작성일:</strong> {new Date().toLocaleDateString()}</p>
              <p><strong>희망 전공:</strong> 기계공학 / 로봇공학</p>
            </div>
            
            <hr />
            
            <div className="portfolio-section">
              <h3>✅ 이수 완료 과목 (Checked)</h3>
              <div className="checked-tags">
                {Object.keys(checkedSubjects).filter(key => checkedSubjects[key]).length > 0 ? (
                  Object.keys(checkedSubjects).filter(key => checkedSubjects[key]).map(subj => (
                    <span key={subj} className="tag">{subj}</span>
                  ))
                ) : (
                  <p className="empty-msg">아직 체크된 과목이 없습니다. [고교 가이드] 탭에서 체크해주세요.</p>
                )}
              </div>
            </div>

            <div className="portfolio-section">
              <h3>📝 나의 탐구 활동 기록</h3>
              <textarea 
                placeholder="여기에 자신의 세특 활동 내용, 독서 기록, 동아리 활동 등을 자유롭게 작성하세요.&#13;&#10;예시) 물리학 시간에 '자이로스코프 원리'를 배우고 드론의 균형 제어에 대해 탐구함."
                value={portfolioText}
                onChange={(e) => setPortfolioText(e.target.value)}
                rows="15"
              />
            </div>

            <button className="print-btn no-print" onClick={handlePrint}>🖨️ PDF로 저장 / 인쇄하기</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App