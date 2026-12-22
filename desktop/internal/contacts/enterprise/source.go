package enterprise

import (
	"context"
	"crypto/tls"
	"io"
	"net"
	"net/http"
	"net/url"
	"strings"
	"time"

	"golang.org/x/net/idna"

	"omnimail/internal/sysproxy"
)

// 只接受当前企业域下的 HTTPS 名单。每次同步也检查已保存的地址。
func SourceURL(email, raw string) (string, error) {
	raw = strings.TrimSpace(raw)
	if len(raw) > 2048 || strings.ContainsAny(raw, "?#\\") || !validEmail(email) {
		return "", ErrAddress
	}
	u, err := url.Parse(raw)
	if err != nil || u.Scheme != "https" || u.User != nil || u.Hostname() == "" ||
		strings.HasSuffix(u.Host, ":") || (u.Port() != "" && u.Port() != "443") {
		return "", ErrAddress
	}
	if path, ok := clean(u.Path, 2048); !ok || path != u.Path || strings.ContainsAny(path, "?#\\") {
		return "", ErrAddress
	}
	_, suffix, _ := strings.Cut(email, "@")
	domain, err := idna.Lookup.ToASCII(suffix)
	if err != nil || net.ParseIP(domain) != nil || strings.HasSuffix(domain, ".") {
		return "", ErrAddress
	}
	host, err := idna.Lookup.ToASCII(u.Hostname())
	if err != nil || strings.Contains(host, "..") || strings.HasPrefix(host, ".") ||
		(host != domain && !strings.HasSuffix(host, "."+domain)) {
		return "", ErrAddress
	}
	u.Host = host
	return u.String(), nil
}

func Fetch(ctx context.Context, mailbox Mailbox) (Snapshot, error) {
	address, err := SourceURL(mailbox.Email, mailbox.SourceURL)
	if err != nil {
		return Snapshot{}, err
	}
	transport := &http.Transport{
		TLSClientConfig:        &tls.Config{MinVersion: tls.VersionTLS12},
		TLSHandshakeTimeout:    10 * time.Second,
		MaxResponseHeaderBytes: 64 << 10,
	}
	return download(ctx, address, sysproxy.NewHTTPTransportForContext(ctx, transport))
}

// 代理按邮箱路由。名单请求仅使用指定地址，无需转交邮箱口令或浏览器会话。
func download(ctx context.Context, address string, transport http.RoundTripper) (Snapshot, error) {
	client := &http.Client{
		Transport:     transport,
		Timeout:       40 * time.Second,
		CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
	}
	defer client.CloseIdleConnections()
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, address, nil)
	if err != nil {
		return Snapshot{}, ErrAddress
	}
	req.Header.Set("Accept", "application/xml, text/xml")
	req.Header.Set("Cache-Control", "no-cache")
	resp, err := client.Do(req)
	if err != nil {
		return Snapshot{}, ErrSource
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK || resp.TLS == nil || len(resp.TLS.VerifiedChains) == 0 {
		return Snapshot{}, ErrSource
	}
	if resp.ContentLength > MaxBytes {
		return Snapshot{}, ErrLimit
	}
	data, err := io.ReadAll(io.LimitReader(resp.Body, MaxBytes+1))
	if err != nil {
		return Snapshot{}, ErrSource
	}
	return parseDirectory(data)
}
