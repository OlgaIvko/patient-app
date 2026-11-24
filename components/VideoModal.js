import React from 'react';
import {
  Modal, View, TouchableOpacity, StyleSheet, Platform, SafeAreaView,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Ionicons } from '@expo/vector-icons';
import { UPLOAD_URL } from '../api/config';

function normalizeVk(url) {
  if (!url) return null;
  let u = url.replace('vk.ru', 'vk.com');
  if (!u.includes('autoplay')) u += (u.includes('?') ? '&' : '?') + 'autoplay=1';
  return u;
}

// Выносим компонент с плеером, чтобы хук useVideoPlayer вызывался безусловно
function VideoPlayerContent({ source }) {
  const player = useVideoPlayer(source, (p) => {
    p.play();
  });

  return (
    <VideoView
      player={player}
      style={{ flex: 1, backgroundColor: '#000' }}
      contentFit="contain"
      allowsFullscreen
      nativeControls={true}
    />
  );
}

export default function VideoModal({ visible, videoUrl, onClose }) {
  if (!visible || !videoUrl) return null;

  const isFile = videoUrl.startsWith('/uploads/');
  const fileSrc = isFile ? `${UPLOAD_URL}${videoUrl}` : null;
  const vkSrc = isFile ? null : normalizeVk(videoUrl);

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={false}
      onRequestClose={onClose}
      supportedOrientations={['portrait', 'landscape']}
    >
      <SafeAreaView style={styles.safe}>
        <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.8}>
          <Ionicons name="close" size={28} color="#FFF" />
        </TouchableOpacity>

        <View style={styles.playerWrap}>
          {isFile ? (
            Platform.OS === 'web' ? (
              <video
                src={fileSrc}
                controls
                autoPlay
                playsInline
                style={{ width: '100%', height: '100%', backgroundColor: '#000' }}
              />
            ) : (
              <VideoPlayerContent source={fileSrc} />
            )
          ) : (
            Platform.OS === 'web' ? (
              <iframe
                src={vkSrc}
                style={{ width: '100%', height: '100%', border: 0 }}
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <WebView
                source={{ uri: vkSrc }}
                style={{ flex: 1, backgroundColor: '#000' }}
                allowsFullscreenVideo
                javaScriptEnabled
                domStorageEnabled
                mediaPlaybackRequiresUserAction={false}
                onShouldStartLoadWithRequest={(request) => {
                  if (
                    request.url.includes('video_ext.php') ||
                    request.url.includes('clip_ext.php') ||
                    request.url.startsWith('about:') ||
                    request.url.startsWith('data:')
                  ) return true;
                  return false;
                }}
              />
            )
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#000' },
  closeBtn: {
    position: 'absolute', top: 16, right: 16, zIndex: 10,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center', justifyContent: 'center',
  },
  playerWrap: { flex: 1, backgroundColor: '#000' },
});
