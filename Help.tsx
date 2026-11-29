import { useEffect } from "react";
import { Btn, TopBar, useGame } from "./common";
import { RACES } from "../game/ponyData";
import { CannonIcon, CoinIcon, CrystalIcon, RainbowCrystalIcon, WalletIcon } from "../art/Icons";

function Sec({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="panel p-4 mb-3">
      <h2 className="text-lg rainbow-text mb-1.5">{title}</h2>
      <div className="text-sm leading-relaxed text-slate-600 grid gap-1">{children}</div>
    </section>
  );
}

export function HelpScreen() {
  const { go, update } = useGame();
  useEffect(() => {
    update((s) => (s.helpSeen ? s : { ...s, helpSeen: true }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="h-full flex flex-col">
      <TopBar title="사용법" />
      <div className="flex-1 scroll-y px-3 pb-8">
        <div className="max-w-2xl mx-auto">
          <Sec title="게임 목표">
            <p>화면 왼쪽의 <b>무지개 성</b>을 지키면서, 오른쪽의 <b>어둠의 성</b>을 무너뜨리면 승리! 슬라임, 박쥐, 나쁜 포니, 유령, 골렘, 드래곤이 계속 몰려와요.</p>
            <p>포니는 앞으로 자동으로 걸어가며 적을 만나면 알아서 싸워요. 적이 떼로 몰려오면 포니를 계속 출격시키세요!</p>
          </Sec>
          <Sec title="전투 조작">
            <p className="flex items-center gap-1"><CoinIcon size={16} /> 돈은 시간이 지나면 자동으로 쌓이고, 적을 쓰러뜨리면 더 얻어요.</p>
            <p>• 아래 <b>포니 버튼</b>을 눌러 출격! (비용이 부족하거나 재출격 대기 중이면 누를 수 없어요)</p>
            <p className="flex items-center gap-1"><WalletIcon size={16} /> <b>지갑 레벨업</b>: 전투 중 돈으로 지갑을 키우면 수입과 보유 한도가 늘어요 (최대 Lv8).</p>
            <p className="flex items-center gap-1"><CannonIcon size={18} /> <b>무지개 캐논</b>: 충전이 100%가 되면 발사! 전장의 모든 적에게 피해를 주고 밀쳐내요.</p>
            <p>• 전장을 <b>드래그</b>(또는 ◀ ▶ 버튼, 방향키)하면 화면을 옮겨 볼 수 있어요. 가만히 두면 자동으로 따라가요.</p>
            <p>• 속도 <b>×2</b> 버튼으로 빠르게, <b>Ⅱ</b> 버튼으로 일시정지.</p>
            <p>• 키보드: 숫자 1~9,0 = 출격 / Space 또는 C = 캐논 / W = 지갑 / P = 일시정지</p>
          </Sec>
          <Sec title="난이도">
            <p>쉬움 · 보통 · 어려움 · 악몽 중 스테이지 선택 화면에서 고를 수 있어요. 어려울수록 적이 강하지만 코인과 크리스탈 보상이 커져요. 난이도별로 처음 클리어할 때마다 보너스가 나와요!</p>
          </Sec>
          <Sec title="포니 뽑기">
            <p className="flex items-center gap-1"><CrystalIcon size={16} /> <b>일반 크리스탈</b>: 노말~레전드까지 낮은 확률로 레어한 포니가 나와요. 10회 뽑기는 슈퍼레어 이상 1마리 확정!</p>
            <p className="flex items-center gap-1"><RainbowCrystalIcon size={16} /> <b>무지개 크리스탈</b>: 레어 이상만 나오고 무지개·갤럭시 포니가 3배 잘 나와요. 10회는 울트라레어 이상 확정!</p>
            <p>• 스테이지 첫 클리어, 보스 격파, 도감 수집 보상으로 크리스탈을 모을 수 있고, 코인 800개를 크리스탈 1개로 교환할 수도 있어요.</p>
            <p>• 이미 가진 포니가 또 나오면 ★이 올라가 능력치가 +5%씩 강해져요.</p>
          </Sec>
          <Sec title="1500마리 포니와 종족">
            <p>단색 · 그라데이션 · 무지개 · 갤럭시 색상과 12가지 종족이 조합되어 총 <b>1500마리</b>의 서로 다른 포니가 있어요.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
              {RACES.map((r) => (
                <p key={r.name}>• <b>{r.name}</b> — {r.desc}</p>
              ))}
            </div>
            <p>희귀도: 노말 &lt; 레어 &lt; 슈퍼레어 &lt; 울트라레어 &lt; 레전드. 희귀할수록 체력과 공격력이 높지만 출격 비용과 재출격 시간도 커요.</p>
          </Sec>
          <Sec title="편성 · 강화">
            <p>• 최대 10마리를 팀에 편성할 수 있어요. 포니 카드를 눌러 <b>편성/해제</b>와 <b>레벨업</b>(코인 사용, 최대 Lv30)을 할 수 있어요.</p>
            <p>• 캐논도 코인으로 강화할 수 있어요.</p>
          </Sec>
          <Sec title="자동저장">
            <p>모든 진행 상황(포니, 레벨, 크리스탈, 클리어 기록)은 변경될 때마다 이 브라우저에 <b>자동 저장</b>돼요. 설정에서 저장 데이터를 초기화할 수도 있어요.</p>
          </Sec>
          <Btn color="#ff7ab8" className="w-full" onClick={() => go({ name: "menu" })}>메뉴로 돌아가기</Btn>
        </div>
      </div>
    </div>
  );
}
