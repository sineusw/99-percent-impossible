await N99AdPrivacy.ready;if(!N99AdPrivacy.canRequestAds)return 'consent step blocks ads';
localStorage.setItem('n99_ads_lastAttempt','0');localStorage.setItem('n99_total','50');
if(!N99Ads.tryOpenPendingAd())return 'game did not open an ad break';
for(let i=0;i<260&&N99Ads.adOpen;i++)await new Promise(r=>setTimeout(r,500));
return N99Ads.adOpen?'stuck on the ad break':st.includes('SHOWED')?'ok':'ad break closed without an ad';
