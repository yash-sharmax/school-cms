import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator, FlatList, Image, Linking, Modal, Pressable,
  RefreshControl, ScrollView, StatusBar, StyleSheet, Text, TextInput, View,
} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import {loadSchoolData, sendEnquiry, type SchoolData} from './api';
import {WEBSITE} from './config';

const NAVY = '#0D2748';
const NAVY2 = '#173F70';
const NAVY950 = '#081C36';
const SAFFRON = '#F59E0B';
const SAFFRON_LIGHT = '#FFBE3C';
const PAPER = '#F4F7FB';
const MUTED = '#64748B';

type Tab = 'home' | 'notices' | 'gallery' | 'faculty' | 'contact';
const TABS: {key: Tab; label: string; glyph: string}[] = [
  {key: 'home', label: 'Home', glyph: '⌂'},
  {key: 'notices', label: 'Notices', glyph: '◉'},
  {key: 'gallery', label: 'Gallery', glyph: '▦'},
  {key: 'faculty', label: 'Faculty', glyph: '♟'},
  {key: 'contact', label: 'Contact', glyph: '✉'},
];

function SectionTitle({kicker, title}: {kicker: string; title: string}) {
  return (
    <View style={styles.sectionHead}>
      <Text style={styles.kicker}>{kicker}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.rule} />
    </View>
  );
}

export default function AppMain() {
  const [tab, setTab] = useState<Tab>('home');
  const [data, setData] = useState<SchoolData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [photo, setPhoto] = useState<number | null>(null);
  const [form, setForm] = useState({name: '', email: '', phone: '', message: ''});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const load = useCallback(async () => {
    try {
      setError('');
      setData(await loadSchoolData());
    } catch {
      setError('Internet check karke phir try karein.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const s = data?.settings;
  const photos = useMemo(
    () => (data?.gallery || []).filter(g => g.media_type !== 'video'),
    [data],
  );

  async function submit() {
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Naam, email aur message zaroor bharein.');
      return;
    }
    setSending(true);
    setError('');
    try {
      await sendEnquiry({
        name: form.name.trim(), email: form.email.trim(),
        phone: form.phone.trim(), message: form.message.trim(),
      });
      setSent(true);
      setForm({name: '', email: '', phone: '', message: ''});
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Send failed.');
    } finally {
      setSending(false);
    }
  }

  const refresh = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={() => { setRefreshing(true); load(); }}
      colors={[SAFFRON]}
      tintColor={SAFFRON}
    />
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root} edges={['top']}>
        <StatusBar barStyle="light-content" />
        <View style={styles.masthead}>
          <View style={styles.logoBox}>
            {s?.logo_url ? (
              <Image source={{uri: s.logo_url}} style={styles.logoImg} />
            ) : (
              <Text style={styles.logoText}>EB</Text>
            )}
          </View>
          <View style={{flex: 1}}>
            <Text style={styles.schoolName} numberOfLines={2}>
              {s?.school_name || 'Govt School of Excellence Bal Vinay Mandir'}
            </Text>
            <Text style={styles.schoolSub}>
              {s?.board_name || 'MP Board'} · Indore
              {s?.established_year ? ` · Since ${s.established_year}` : ''}
            </Text>
          </View>
          <Pressable style={styles.webBtn} onPress={() => Linking.openURL(WEBSITE)}>
            <Text style={styles.webBtnText}>Website ↗</Text>
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={SAFFRON} />
            <Text style={styles.muted}>School ki jaankari load ho rahi hai…</Text>
          </View>
        ) : !data ? (
          <View style={styles.center}>
            <Text style={styles.errorText}>{error || 'Data load nahi hua.'}</Text>
            <Pressable style={styles.primaryBtn} onPress={load}>
              <Text style={styles.primaryBtnText}>Phir try karein</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {tab === 'home' && (
              <ScrollView refreshControl={refresh} contentContainerStyle={styles.page}>
                {data.hero[0]?.image_url ? (
                  <View style={styles.hero}>
                    <Image source={{uri: data.hero[0].image_url}} style={styles.heroImg} />
                    <View style={styles.heroShade}>
                      <Text style={styles.heroTitle}>{data.hero[0].title}</Text>
                      {!!data.hero[0].subtitle && (
                        <Text style={styles.heroSub}>{data.hero[0].subtitle}</Text>
                      )}
                    </View>
                  </View>
                ) : null}
                <View style={styles.statsRow}>
                  {[
                    [s?.students_count || '—', 'Students'],
                    [s?.staff_count || '—', 'Faculty'],
                    [s?.established_year || '—', 'Established'],
                  ].map(([v, l]) => (
                    <View key={l} style={styles.stat}>
                      <Text style={styles.statValue}>{v}</Text>
                      <Text style={styles.statLabel}>{l}</Text>
                    </View>
                  ))}
                </View>
                {!!s?.tagline && <Text style={styles.tagline}>{s.tagline}</Text>}
                {data.notices.length > 0 && (
                  <>
                    <SectionTitle kicker="NOTICE BOARD" title="Latest Notices" />
                    {data.notices.slice(0, 3).map(n => (
                      <View key={n.id} style={styles.card}>
                        <Text style={styles.cardTitle}>{n.is_pinned ? '◆ ' : ''}{n.title}</Text>
                        {!!n.body && <Text style={styles.cardBody}>{n.body}</Text>}
                      </View>
                    ))}
                    <Pressable onPress={() => setTab('notices')}>
                      <Text style={styles.moreLink}>Saare notices dekhein →</Text>
                    </Pressable>
                  </>
                )}
                {data.events.length > 0 && (
                  <>
                    <SectionTitle kicker="CALENDAR" title="Upcoming Events" />
                    {data.events.slice(0, 3).map(ev => (
                      <View key={ev.id} style={styles.card}>
                        <Text style={styles.dateChip}>{ev.event_date}</Text>
                        <Text style={styles.cardTitle}>{ev.title}</Text>
                        {!!ev.location && <Text style={styles.muted}>⌖ {ev.location}</Text>}
                        {!!ev.description && <Text style={styles.cardBody}>{ev.description}</Text>}
                      </View>
                    ))}
                  </>
                )}
                {data.facilities.length > 0 && (
                  <>
                    <SectionTitle kicker="CAMPUS" title="Facilities" />
                    <View style={styles.grid2}>
                      {data.facilities.slice(0, 6).map(f => (
                        <View key={f.id} style={styles.facility}>
                          {!!f.image_url && <Image source={{uri: f.image_url}} style={styles.facilityImg} />}
                          <Text style={styles.facilityTitle}>{f.title}</Text>
                          {!!f.description && (
                            <Text style={styles.facilityBody} numberOfLines={3}>{f.description}</Text>
                          )}
                        </View>
                      ))}
                    </View>
                  </>
                )}
                {photos.length > 0 && (
                  <>
                    <SectionTitle kicker="GALLERY" title="Moments from Campus" />
                    <View style={styles.grid2}>
                      {photos.slice(0, 4).map((g, i) => (
                        <Pressable key={g.id} onPress={() => setPhoto(i)} style={styles.tileWrap}>
                          <Image source={{uri: g.image_url}} style={styles.tile} />
                          {!!g.caption && <Text style={styles.tileCaption} numberOfLines={1}>{g.caption}</Text>}
                        </Pressable>
                      ))}
                    </View>
                    <Pressable onPress={() => setTab('gallery')}>
                      <Text style={styles.moreLink}>Poori gallery dekhein →</Text>
                    </Pressable>
                  </>
                )}
              </ScrollView>
            )}

            {tab === 'notices' && (
              <FlatList
                data={data.notices}
                keyExtractor={n => n.id}
                refreshControl={refresh}
                contentContainerStyle={styles.page}
                ListHeaderComponent={<SectionTitle kicker="NOTICE BOARD" title="Notices & News" />}
                ListEmptyComponent={<Text style={styles.muted}>Abhi koi notice nahi hai.</Text>}
                renderItem={({item: n}) => (
                  <View style={styles.card}>
                    <Text style={styles.cardTitle}>{n.is_pinned ? '◆ ' : ''}{n.title}</Text>
                    {!!n.body && <Text style={styles.cardBody}>{n.body}</Text>}
                    <Text style={styles.dateText}>
                      {new Date(n.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })}
                    </Text>
                  </View>
                )}
                ListFooterComponent={
                  data.news.length > 0 ? (
                    <View>
                      <SectionTitle kicker="STORIES" title="School News" />
                      {data.news.map(n => (
                        <View key={n.id} style={styles.card}>
                          <Text style={styles.cardTitle}>{n.title}</Text>
                          {!!(n.excerpt || n.body) && (
                            <Text style={styles.cardBody}>{n.excerpt || n.body}</Text>
                          )}
                        </View>
                      ))}
                    </View>
                  ) : undefined
                }
              />
            )}

            {tab === 'gallery' && (
              <FlatList
                data={photos}
                keyExtractor={g => g.id}
                numColumns={2}
                refreshControl={refresh}
                contentContainerStyle={styles.page}
                columnWrapperStyle={{gap: 12}}
                ListHeaderComponent={<SectionTitle kicker="GALLERY" title="Photo Gallery" />}
                ListEmptyComponent={<Text style={styles.muted}>Photos jald aa rahi hain.</Text>}
                renderItem={({item: g, index}) => (
                  <Pressable onPress={() => setPhoto(index)} style={styles.tileWrap}>
                    <Image source={{uri: g.image_url}} style={styles.tile} />
                    {!!g.caption && <Text style={styles.tileCaption} numberOfLines={1}>{g.caption}</Text>}
                  </Pressable>
                )}
              />
            )}

            {tab === 'faculty' && (
              <FlatList
                data={data.teachers}
                keyExtractor={t => t.id}
                numColumns={2}
                refreshControl={refresh}
                contentContainerStyle={styles.page}
                columnWrapperStyle={{gap: 12}}
                ListHeaderComponent={<SectionTitle kicker="PEOPLE" title="Our Faculty" />}
                ListEmptyComponent={<Text style={styles.muted}>Faculty list jald aa rahi hai.</Text>}
                renderItem={({item: t}) => (
                  <View style={styles.teacher}>
                    {t.photo_url ? (
                      <Image source={{uri: t.photo_url}} style={styles.avatar} />
                    ) : (
                      <View style={[styles.avatar, styles.avatarFallback]}>
                        <Text style={styles.avatarText}>
                          {t.name.split(' ').map(w => w[0]).slice(0, 2).join('')}
                        </Text>
                      </View>
                    )}
                    <Text style={styles.teacherName}>{t.name}</Text>
                    {!!t.role && <Text style={styles.teacherRole}>{t.role}</Text>}
                    {!!t.subject && <Text style={styles.muted}>{t.subject}</Text>}
                  </View>
                )}
              />
            )}

            {tab === 'contact' && (
              <ScrollView refreshControl={refresh} contentContainerStyle={styles.page}>
                <SectionTitle kicker="REACH US" title="Contact & Enquiry" />
                <View style={[styles.card, styles.contactCard]}>
                  {!!s?.address && <Text style={styles.contactLine}>⌖ {s.address}, {s.city}</Text>}
                  {!!s?.phone && (
                    <Pressable onPress={() => Linking.openURL(`tel:${s.phone.replace(/\s/g, '')}`)}>
                      <Text style={styles.contactLink}>✆ {s.phone}</Text>
                    </Pressable>
                  )}
                  {!!s?.email && (
                    <Pressable onPress={() => Linking.openURL(`mailto:${s.email}`)}>
                      <Text style={styles.contactLink}>✉ {s.email}</Text>
                    </Pressable>
                  )}
                </View>
                {sent ? (
                  <View style={[styles.card, styles.sentCard]}>
                    <Text style={styles.sentTitle}>Dhanyavaad!</Text>
                    <Text style={styles.cardBody}>Aapki enquiry school tak pahunch gayi hai.</Text>
                    <Pressable style={styles.primaryBtn} onPress={() => setSent(false)}>
                      <Text style={styles.primaryBtnText}>Ek aur enquiry bhejein</Text>
                    </Pressable>
                  </View>
                ) : (
                  <View style={styles.card}>
                    <Text style={styles.label}>Aapka naam *</Text>
                    <TextInput style={styles.input} value={form.name} maxLength={100}
                      onChangeText={v => setForm({...form, name: v})}
                      placeholder="Poora naam" placeholderTextColor="#94A3B8" />
                    <Text style={styles.label}>Phone</Text>
                    <TextInput style={styles.input} value={form.phone} maxLength={20}
                      keyboardType="phone-pad"
                      onChangeText={v => setForm({...form, phone: v})}
                      placeholder="Mobile number" placeholderTextColor="#94A3B8" />
                    <Text style={styles.label}>Email *</Text>
                    <TextInput style={styles.input} value={form.email} maxLength={150}
                      keyboardType="email-address" autoCapitalize="none"
                      onChangeText={v => setForm({...form, email: v})}
                      placeholder="you@example.com" placeholderTextColor="#94A3B8" />
                    <Text style={styles.label}>Message *</Text>
                    <TextInput style={[styles.input, styles.textarea]} value={form.message}
                      maxLength={2000} multiline
                      onChangeText={v => setForm({...form, message: v})}
                      placeholder="Admission / koi sawaal…" placeholderTextColor="#94A3B8" />
                    {!!error && <Text style={styles.errorText}>{error}</Text>}
                    <Pressable style={[styles.primaryBtn, sending && {opacity: 0.6}]}
                      disabled={sending} onPress={submit}>
                      <Text style={styles.primaryBtnText}>
                        {sending ? 'Bhej rahe hain…' : 'Enquiry bhejein →'}
                      </Text>
                    </Pressable>
                  </View>
                )}
              </ScrollView>
            )}
          </>
        )}

        <View style={styles.tabBar}>
          {TABS.map(t => {
            const active = tab === t.key;
            return (
              <Pressable key={t.key} style={styles.tabBtn} onPress={() => setTab(t.key)}
                accessibilityLabel={t.label}>
                <Text style={[styles.tabGlyph, active && styles.tabActive]}>{t.glyph}</Text>
                <Text style={[styles.tabLabel, active && styles.tabActive]}>{t.label}</Text>
                {active && <View style={styles.tabDot} />}
              </Pressable>
            );
          })}
        </View>

        <Modal visible={photo !== null} transparent animationType="fade"
          onRequestClose={() => setPhoto(null)}>
          <View style={styles.lightbox}>
            {photo !== null && photos[photo] && (
              <>
                <Image source={{uri: photos[photo].image_url}}
                  style={styles.lightboxImg} resizeMode="contain" />
                {!!photos[photo].caption && (
                  <Text style={styles.lightboxCaption}>{photos[photo].caption}</Text>
                )}
                <Text style={styles.lightboxCount}>{photo + 1} / {photos.length}</Text>
                <View style={styles.lightboxRow}>
                  <Pressable style={styles.glassBtn}
                    onPress={() => setPhoto((photo - 1 + photos.length) % photos.length)}>
                    <Text style={styles.glassText}>‹</Text>
                  </Pressable>
                  <Pressable style={styles.glassBtn} onPress={() => setPhoto(null)}>
                    <Text style={styles.glassText}>✕</Text>
                  </Pressable>
                  <Pressable style={styles.glassBtn}
                    onPress={() => setPhoto((photo + 1) % photos.length)}>
                    <Text style={styles.glassText}>›</Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: PAPER},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24},
  masthead: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: NAVY950,
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 3, borderBottomColor: SAFFRON,
  },
  logoBox: {
    width: 46, height: 46, borderRadius: 12, backgroundColor: NAVY2,
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  logoImg: {width: 46, height: 46},
  logoText: {color: SAFFRON_LIGHT, fontWeight: '900', fontSize: 17},
  schoolName: {color: '#fff', fontWeight: '800', fontSize: 15, lineHeight: 19},
  schoolSub: {color: 'rgba(255,255,255,0.65)', fontSize: 12, marginTop: 2},
  webBtn: {
    backgroundColor: SAFFRON, paddingHorizontal: 12, paddingVertical: 8,
    borderTopLeftRadius: 10, borderBottomRightRadius: 10,
  },
  webBtnText: {color: NAVY950, fontWeight: '800', fontSize: 12.5},
  page: {padding: 16, paddingBottom: 28, gap: 12},
  hero: {borderRadius: 18, overflow: 'hidden', backgroundColor: NAVY950},
  heroImg: {width: '100%', height: 220},
  heroShade: {
    position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16,
    backgroundColor: 'rgba(8,28,54,0.72)',
  },
  heroTitle: {color: '#fff', fontWeight: '900', fontSize: 21, lineHeight: 26},
  heroSub: {color: 'rgba(255,255,255,0.85)', marginTop: 4, fontSize: 14},
  statsRow: {flexDirection: 'row', gap: 10},
  stat: {
    flex: 1, backgroundColor: NAVY, paddingVertical: 14, alignItems: 'center',
    borderTopLeftRadius: 14, borderBottomRightRadius: 14,
  },
  statValue: {color: SAFFRON_LIGHT, fontWeight: '900', fontSize: 19},
  statLabel: {color: 'rgba(255,255,255,0.75)', fontSize: 11.5, marginTop: 2, fontWeight: '700'},
  tagline: {color: NAVY2, fontSize: 15.5, lineHeight: 22, fontWeight: '600', paddingHorizontal: 2},
  sectionHead: {marginTop: 14, marginBottom: 2},
  kicker: {color: '#B45309', fontWeight: '900', fontSize: 11, letterSpacing: 2.2},
  sectionTitle: {color: NAVY, fontWeight: '900', fontSize: 23, marginTop: 3},
  rule: {width: 44, height: 3.5, backgroundColor: SAFFRON, borderRadius: 2, marginTop: 7},
  card: {
    backgroundColor: '#fff', padding: 16, gap: 5, marginBottom: 4,
    borderTopLeftRadius: 16, borderBottomRightRadius: 16,
    borderWidth: 1, borderColor: '#D9E4F2', elevation: 2,
  },
  cardTitle: {color: NAVY, fontWeight: '800', fontSize: 16.5, lineHeight: 22},
  cardBody: {color: '#475569', fontSize: 14.5, lineHeight: 21},
  muted: {color: MUTED, fontSize: 13.5},
  dateText: {color: '#94A3B8', fontSize: 12, fontWeight: '700', marginTop: 4},
  dateChip: {
    alignSelf: 'flex-start', backgroundColor: SAFFRON, color: NAVY950, fontWeight: '900',
    fontSize: 12, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, overflow: 'hidden',
  },
  moreLink: {color: NAVY2, fontWeight: '800', fontSize: 14.5, paddingVertical: 4},
  grid2: {flexDirection: 'row', flexWrap: 'wrap', gap: 12},
  facility: {
    width: '48%', backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden',
    borderWidth: 1, borderColor: '#D9E4F2', paddingBottom: 12,
  },
  facilityImg: {width: '100%', height: 92},
  facilityTitle: {color: NAVY, fontWeight: '800', fontSize: 14.5, paddingHorizontal: 12, marginTop: 10},
  facilityBody: {color: MUTED, fontSize: 12.5, lineHeight: 17, paddingHorizontal: 12, marginTop: 3},
  tileWrap: {flex: 1, minWidth: '46%', marginBottom: 12, borderRadius: 14, overflow: 'hidden', backgroundColor: NAVY950},
  tile: {width: '100%', height: 150},
  tileCaption: {
    position: 'absolute', left: 0, right: 0, bottom: 0, color: '#fff',
    backgroundColor: 'rgba(8,28,54,0.72)', fontSize: 12, fontWeight: '700',
    paddingHorizontal: 10, paddingVertical: 6,
  },
  teacher: {
    flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 16, alignItems: 'center',
    marginBottom: 12, borderWidth: 1, borderColor: '#D9E4F2',
  },
  avatar: {width: 76, height: 76, borderRadius: 38},
  avatarFallback: {backgroundColor: NAVY2, alignItems: 'center', justifyContent: 'center'},
  avatarText: {color: '#fff', fontWeight: '900', fontSize: 24},
  teacherName: {color: NAVY, fontWeight: '800', fontSize: 15, textAlign: 'center', marginTop: 10},
  teacherRole: {color: NAVY2, fontWeight: '700', fontSize: 13, textAlign: 'center', marginTop: 2},
  contactCard: {backgroundColor: NAVY, borderColor: NAVY},
  contactLine: {color: '#fff', fontSize: 14.5, lineHeight: 21},
  contactLink: {color: SAFFRON_LIGHT, fontSize: 15, fontWeight: '800', paddingVertical: 3},
  sentCard: {backgroundColor: '#ECFDF5', borderColor: '#A7F3D0'},
  sentTitle: {color: NAVY, fontWeight: '900', fontSize: 20},
  label: {color: '#334155', fontWeight: '700', fontSize: 13.5, marginTop: 8},
  input: {
    borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12, backgroundColor: '#fff',
    paddingHorizontal: 13, paddingVertical: 11, fontSize: 15, color: '#17233B', marginTop: 5,
  },
  textarea: {minHeight: 110, textAlignVertical: 'top'},
  primaryBtn: {
    backgroundColor: NAVY2, paddingVertical: 14, paddingHorizontal: 22, alignItems: 'center',
    marginTop: 14, borderTopLeftRadius: 14, borderBottomRightRadius: 14,
  },
  primaryBtnText: {color: '#fff', fontWeight: '800', fontSize: 15.5},
  errorText: {color: '#DC2626', fontWeight: '700', fontSize: 14, marginTop: 8},
  tabBar: {
    flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1,
    borderTopColor: '#D9E4F2', paddingTop: 7, paddingBottom: 9,
  },
  tabBtn: {flex: 1, alignItems: 'center', gap: 1},
  tabGlyph: {fontSize: 19, color: '#94A3B8'},
  tabLabel: {fontSize: 11, fontWeight: '700', color: '#94A3B8'},
  tabActive: {color: NAVY2},
  tabDot: {width: 5, height: 5, borderRadius: 3, backgroundColor: SAFFRON, marginTop: 2},
  lightbox: {
    flex: 1, backgroundColor: 'rgba(4,15,32,0.97)', alignItems: 'center',
    justifyContent: 'center', padding: 16, gap: 12,
  },
  lightboxImg: {width: '100%', height: '72%'},
  lightboxCaption: {color: '#fff', fontWeight: '800', fontSize: 16, textAlign: 'center'},
  lightboxCount: {color: 'rgba(255,255,255,0.6)', fontWeight: '700', fontSize: 12.5},
  lightboxRow: {flexDirection: 'row', gap: 18},
  glassBtn: {
    width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)',
  },
  glassText: {color: '#fff', fontSize: 24, fontWeight: '800'},
});
