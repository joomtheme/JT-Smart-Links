<?php
/** @license GPL-2.0-or-later */
namespace Joomtheme\Plugin\System\JtSmartLinks\Extension;

defined('_JEXEC') or die;

use Joomla\CMS\Document\HtmlDocument;
use Joomla\CMS\Event\Application\BeforeRenderEvent;
use Joomla\CMS\Language\Text;
use Joomla\CMS\Plugin\CMSPlugin;
use Joomla\Event\SubscriberInterface;

final class JtSmartLinks extends CMSPlugin implements SubscriberInterface
{
    public static function getSubscribedEvents(): array
    {
        return ['onBeforeRender' => 'prepareAssets'];
    }

    public function prepareAssets(BeforeRenderEvent $event): void
    {
        $app = $event->getApplication();
        if (!$app->isClient('site') && !($app->isClient('administrator') && $this->params->get('administrator', 0))) {
            return;
        }
        $doc = $app->getDocument();
        if (!$doc instanceof HtmlDocument || (!$this->params->get('external', 1) && !$this->params->get('internal', 0))) {
            return;
        }
        $this->loadLanguage();
        $wa = $doc->getWebAssetManager();
        $wa->getRegistry()->addRegistryFile('media/plg_system_jtsmartlinks/joomla.asset.json');
        $wa->useScript('plg_system_jtsmartlinks')->useStyle('plg_system_jtsmartlinks');
        $doc->addScriptOptions('plg_system_jtsmartlinks', [
            'external' => (bool) $this->params->get('external', 1),
            'internal' => (bool) $this->params->get('internal', 0),
            'scope' => (string) $this->params->get('scope', 'body'),
            'exclude' => (string) $this->params->get('exclude', 'header, footer, nav, .btn, [role="button"]'),
            'favicon' => (bool) $this->params->get('favicon', 0),
            'theme' => (string) $this->params->get('theme', 'auto'),
            'delay' => max(0, min(1000, (int) $this->params->get('delay', 180))),
            'labels' => array_combine(['preview', 'open', 'copy', 'copied', 'failed'], array_map(static fn ($key) => Text::_('PLG_SYSTEM_JTSMARTLINKS_' . $key), ['PREVIEW', 'OPEN', 'COPY', 'COPIED', 'FAILED'])),
        ]);
    }
}
