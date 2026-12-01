'use client';

import React, { useState, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stage, useGLTF, Text } from '@react-three/drei';
import * as THREE from 'three';

function GrillScene({
  exploded,
  engravingText,
  steelThickness,
  hasSideTables,
}: {
  exploded: boolean;
  engravingText: string;
  steelThickness: number;
  hasSideTables: boolean;
}) {
  // Убедись, что путь совпадает с твоим файлом (grill.glb или grill0.glb)
  const { scene } = useGLTF('/models/grill0.glb');
  const groupRef = useRef<THREE.Group>(null);

  React.useEffect(() => {
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        if (child.name === 'Table_L' || child.name === 'Table_R') {
          child.visible = hasSideTables;
        }
      }
    });
  }, [scene, hasSideTables]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        if (!child.userData.origPos) {
          child.userData.origPos = child.position.clone();
        }
        const orig = child.userData.origPos as THREE.Vector3;
        const target = orig.clone();

        if (exploded) {
          if (child.name === 'Lid') target.z += 35;
          if (child.name === 'Table_L') target.x -= 35;
          if (child.name === 'Table_R') target.x += 35;
        }

        child.position.lerp(target, delta * 5);
      }
    });
  });

  return (
    <group ref={groupRef}>
      <primitive object={scene} />

      {engravingText && (
        <Text
          position={[0, 0.72, 0.28]}
          fontSize={0.055}
          color={steelThickness >= 4 ? '#ea580c' : '#1e293b'}
          anchorX="center"
          anchorY="middle"
        >
          {engravingText.toUpperCase()}
        </Text>
      )}
    </group>
  );
}

export default function GrillConfigurator() {
  const [steelThickness, setSteelThickness] = useState<number>(3);
  const [hasSideTables, setHasSideTables] = useState<boolean>(true);
  const [engraving, setEngraving] = useState<string>('СЕМЬЯ ИВАНОВЫХ');
  const [exploded, setExploded] = useState<boolean>(false);

  const basePrice = 24000;
  const thicknessPrice = steelThickness === 3 ? 0 : steelThickness === 4 ? 4500 : 8500;
  const tablesPrice = hasSideTables ? 3500 : 0;
  const engravingPrice = engraving.trim().length > 0 ? 2000 : 0;
  const totalPrice = basePrice + thicknessPrice + tablesPrice + engravingPrice;

  return (
    <div className="flex flex-col lg:flex-row min-h-[100dvh] lg:h-[100dvh] bg-slate-50 text-slate-900 font-sans">
      {/* 3D-сцена: на мобильных сверху 46% высоты экрана, на десктопе слева на всю высоту */}
      <div className="relative w-full h-[46dvh] lg:h-full lg:flex-1 bg-gradient-to-b from-slate-100 to-slate-200/80 touch-none shrink-0">
        {/* Бейдж-подсказка для тач-управления */}
        <div className="absolute top-3 left-3 z-10 px-3 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-slate-200/80 text-[11px] font-medium text-slate-600 shadow-xs">
          Вращайте 3D-модель пальцем или мышью
        </div>

        <Canvas shadows camera={{ position: [2.5, 1.8, 2.5], fov: 45 }}>
          <color attach="background" args={['#f1f5f9']} />
          <Suspense fallback={null}>
            <Stage environment="studio" intensity={0.7} adjustCamera={1.25}>
              <GrillScene
                exploded={exploded}
                engravingText={engraving}
                steelThickness={steelThickness}
                hasSideTables={hasSideTables}
              />
            </Stage>
          </Suspense>
          <OrbitControls
            makeDefault
            enablePan={false}
            minPolarAngle={0.1}
            maxPolarAngle={Math.PI / 2}
          />
        </Canvas>

        {/* Кнопка разбора конструкции */}
        <button
          onClick={() => setExploded(!exploded)}
          className="absolute bottom-3 left-3 right-3 sm:right-auto z-10 px-4 py-2.5 rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-sm hover:border-orange-500 active:scale-[0.99] text-xs sm:text-sm font-semibold text-slate-800 transition cursor-pointer flex items-center justify-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-orange-500" />
          {exploded ? 'Собрать конструкцию' : 'Разобрать по деталям (ЧПУ)'}
        </button>
      </div>

      {/* Панель управления: Mobile First (скроллится на мобильных, с липким футером) */}
      <div className="flex-1 lg:flex-none w-full lg:w-[440px] bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col justify-between lg:overflow-y-auto">
        <div className="p-4 sm:p-6 space-y-5">
          {/* Заголовок */}
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-orange-50 text-orange-700 text-[11px] font-bold uppercase tracking-wider">
              Собственное производство ЧПУ
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2 tracking-tight">
              Гриль-смокер «Профи»
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
              Лазерный раскрой металла без зазоров, термостойкая порошковая покраска до 800°C
            </p>
          </div>

          {/* Выбор толщины стали */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs sm:text-sm font-semibold text-slate-800">
                Толщина стали жаровни
              </label>
              <span className="text-xs text-slate-400">
                {steelThickness === 3
                  ? 'Для дачи'
                  : steelThickness === 4
                  ? 'Оптимально'
                  : 'Коммерческий ресурс'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { mm: 3, label: '3 мм', extra: 'В базе' },
                { mm: 4, label: '4 мм', extra: '+4 500 ₽' },
                { mm: 5, label: '5 мм', extra: '+8 500 ₽' },
              ].map((item) => {
                const active = steelThickness === item.mm;
                return (
                  <button
                    key={item.mm}
                    onClick={() => setSteelThickness(item.mm)}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      active
                        ? 'border-orange-600 bg-orange-50/60 ring-1 ring-orange-600'
                        : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
                    }`}
                  >
                    <div className={`font-bold text-sm ${active ? 'text-orange-700' : 'text-slate-900'}`}>
                      {item.label}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{item.extra}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Опция боковых столиков */}
          <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition cursor-pointer">
            <div className="pr-3">
              <div className="text-sm font-semibold text-slate-900">Боковые съёмные столики</div>
              <div className="text-xs text-slate-500 mt-0.5">
                Удобная рабочая зона (+3 500 ₽)
              </div>
            </div>
            <input
              type="checkbox"
              checked={hasSideTables}
              onChange={(e) => setHasSideTables(e.target.checked)}
              className="w-5 h-5 accent-orange-600 rounded cursor-pointer shrink-0"
            />
          </label>

          {/* Именная лазерная резка */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs sm:text-sm font-semibold text-slate-800">
                Именная резка на ЧПУ
              </label>
              <span className="text-xs font-medium text-orange-600">+2 000 ₽</span>
            </div>
            <input
              type="text"
              maxLength={20}
              value={engraving}
              onChange={(e) => setEngraving(e.target.value)}
              placeholder="Например: Семья Ивановых"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 focus:border-orange-600 focus:ring-2 focus:ring-orange-600/15 outline-none text-sm text-slate-900 placeholder:text-slate-400 transition"
            />
          </div>
        </div>

               {/* Липкий нижний блок с итоговой ценой для мобильных */}
        <div className="sticky bottom-0 p-4 sm:p-6 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500">Итоговая стоимость</div>
              <div className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                {totalPrice.toLocaleString('ru-RU')} ₽
              </div>
            </div>
            <button
              onClick={() =>
                alert(
                  `Спецификация для цеха ЧПУ:\n• Модель: Гриль-смокер «Профи»\n• Сталь: ${steelThickness} мм\n• Боковые столики: ${
                    hasSideTables ? 'Да' : 'Нет'
                  }\n• Лазерная резка: "${engraving || 'Без текста'}"\n• Итого: ${totalPrice.toLocaleString('ru-RU')} ₽`
                )
              }
              className="px-5 sm:px-6 py-3.5 rounded-xl bg-orange-600 hover:bg-orange-500 active:scale-[0.98] text-white font-semibold text-sm shadow-sm shadow-orange-600/20 transition cursor-pointer shrink-0"
            >
              Заказать расчёт
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
