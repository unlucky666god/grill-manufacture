'use client';

import React, { useState, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, useGLTF, Center, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

function GrillScene({
  exploded,
  hasSideTables,
}: {
  exploded: boolean;
  hasSideTables: boolean;
}) {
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
      <Center>
        <primitive object={scene} scale={0.25} />
      </Center>
    </group>
  );
}

export default function GrillConfigurator() {
  const [steelThickness, setSteelThickness] = useState<number>(3);
  const [hasSideTables, setHasSideTables] = useState<boolean>(true);
  const [exploded, setExploded] = useState<boolean>(false);

  const basePrice = 24000;
  const thicknessPrice = steelThickness === 3 ? 0 : steelThickness === 4 ? 4500 : 8500;
  const tablesPrice = hasSideTables ? 3500 : 0;
  const totalPrice = basePrice + thicknessPrice + tablesPrice;

  return (
    <div className="flex flex-col lg:flex-row min-h-[100dvh] lg:h-[100dvh] bg-slate-50 text-slate-900 font-sans">
      {/* 3D-сцена */}
      <div className="relative w-full h-[46dvh] lg:h-full lg:flex-1 bg-gradient-to-b from-slate-100 to-slate-200/80 touch-none shrink-0">
        <div className="absolute top-3 left-3 z-10 px-3 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-slate-200/80 text-[11px] font-medium text-slate-600 shadow-xs">
          Вращайте 3D-модель пальцем или мышью
        </div>

        <Canvas shadows camera={{ position: [1.8, 1.2, 2.2], fov: 40 }}>
          <color attach="background" args={['#f1f5f9']} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 8, 5]} intensity={1.2} castShadow />
          <Environment preset="studio" />

          <Suspense fallback={null}>
            <Center>
              <GrillScene
                exploded={exploded}
                hasSideTables={hasSideTables}
              />
            </Center>
            <ContactShadows position={[0, -0.55, 0]} opacity={0.35} scale={5} blur={2} />
          </Suspense>

          <OrbitControls
            makeDefault
            target={[0, 0, 0]}
            enablePan={false}
            minDistance={1.2}
            maxDistance={5}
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

      {/* Панель управления */}
      <div className="flex-1 lg:flex-none w-full lg:w-[440px] bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col justify-between lg:overflow-y-auto">
        <div className="p-4 sm:p-6 space-y-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-orange-50 text-orange-700 text-[11px] font-bold uppercase tracking-wider">
              Собственное производство
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2 tracking-tight">
              Гриль-смокер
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
        </div>

        {/* Липкий нижний блок с итоговой ценой */}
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
                  }\n• Итого: ${totalPrice.toLocaleString('ru-RU')} ₽`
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
