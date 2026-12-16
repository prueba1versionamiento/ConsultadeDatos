import { Component, OnInit, Input, QueryList, ViewChildren, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import * as pdfjsLib from 'pdfjs-dist';
import { FileUpload } from 'primeng/fileupload';
import { DocsExtraerPaginasComponent } from '../../../docsextraerpaginas/componentes/docsExtraerPaginas.component';
import { DocumentoAws } from '../../../documentoAws';
import { SubirDocsRequisitoComponent } from './subirdocsrequisito.component';

@Component({
    selector: 'tabs-docs-requisitos',
    templateUrl: 'tabdocsrequisitos.html',
    styles: [`
        /** Para controlar el estilo del acordion dentro del pdialog */
        :host ::ng-deep {
            .p-accordion-tab:not(.p-accordion-tab-active) {
                .p-toggleable-content {
                    height: 0;
                    overflow: hidden;
                }
            }

            .p-accordion-tab.p-accordion-tab-active {
                .p-toggleable-content {
                    height: auto !important;
                    overflow: auto !important;
                }
            }

            .nowrapdocgen .p-button-label {
                width: 5rem;
                overflow: hidden;
                white-space: nowrap;
                text-overflow: ellipsis;
            }

            .nowrapdocgenpeq .p-button-label {
                width: 1.5rem;
                overflow: hidden;
                white-space: nowrap;
                text-overflow: ellipsis;
            }

            .nowraparchivo .p-button-label {
                width: 3rem;
                overflow: hidden;
                white-space: nowrap;
                text-overflow: ellipsis;
            }

            @media (max-width: 1500px) {
                .nowrapdocgen .p-button-label {
                    width: 4rem;
                }
            }

            /** Eliminar padding de p-tabview-panel */
            .p-tabview-panels {
                padding: 0 !important;
            }

            .readonly-checkbox .p-checkbox-icon {
                color: #000 !important;
                opacity: 1 !important;
            }
        }
  `],
    standalone: false
})
export class TabDocsRequisitoComponent extends BaseComponent implements OnInit {

    @ViewChildren(DocsExtraerPaginasComponent) docsExtraerPaginasComponent: QueryList<DocsExtraerPaginasComponent>;

    @ViewChildren(SubirDocsRequisitoComponent) subirDocsRequisitoComponent: QueryList<SubirDocsRequisitoComponent>;

    @ViewChildren('fileUploadgeneral') fileUploadsgeneral: QueryList<FileUpload>;

    lDocumentosGenerales: Map<string, DocumentoAws> = new Map();

    documentoGeneralSize = 10; //10MB

    @Input()
    indextabdocs: number;

    @Input()
    ccatalogodetalle: string = '';

    @Input()
    cpersonaDinamica: any;

    @Input()
    solicitudReg: any;

    @Input()
    tramitetarea: any;

    @Input()
    tbpmtarearequisito: boolean = true;

    @Input()
    cargarDatos: boolean = true;

    @Input()
    permiteverificar: boolean = false;

    //Variable para controlar las vistas del flujo en reimpresiones
    @Input()
    permiteVisualizar: boolean = false;

    lGruposTramitesDocumentos: Map<string, any[]> = new Map();

    //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
    porcentajeCompresion: string = null;

    //Variable para controlar la habilitacion de la pagina
    habilitaPagina: boolean = false;

    //Variable para tener el documento general
    docucmentoGeneral: DocumentoAws;

    @Input()
    mostrarDescargar: boolean = false;

    @Input() estadoAcordion: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'TABSTAREAREQUISITO', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        this.consultarCatalogos();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltrop = {};
        mfiltrop['pk.codigo'] = 'PORCENTAJE_COMPRESION_PDF';
        const consultaParam = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrop, null);
        this.addConsultaCatalogos('PORCENCOMPRESION', consultaParam, null, null);

        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        if (resp.PORCENCOMPRESION) {
            this.porcentajeCompresion = resp.PORCENCOMPRESION?.texto;
        }
    }

    obtenerNombreDocumentoGeneral(grupo: any): string {
        let nombreArchivo: string = "";
        let keyMap = this.getclaveCompuesta(grupo, this.cpersonaDinamica);

        let doc = this.buscarDocumentoGenerales(keyMap);

        if (doc) {
            nombreArchivo = doc.nombre;
        } else {
            nombreArchivo = "Documento General"
        }
        return nombreArchivo;
    }


    private reestablecerFileUpload(index: number) {
        const fileUpload = this.fileUploadsgeneral.toArray()[index];
        if (fileUpload) {
            fileUpload.clear();
        }
    }

    extraerDocumentos(event) {
        let clavecompuesta = event.cdocumentoGeneral;
        let item = event.cdocumentoDestino;

        const componenteEncontrado = this.docsExtraerPaginasComponent.find(itemComponent =>
            itemComponent.cdocumentoGeneral === clavecompuesta && itemComponent.cdocumentoDestino === item
        );

        if (componenteEncontrado) {
            if (this.docucmentoGeneral) {
                componenteEncontrado.archivoFile = this.docucmentoGeneral.archivofile;
                componenteEncontrado.archivoGeneralbytes = this.docucmentoGeneral.archivobytes;
                componenteEncontrado.archivoGeneralNombre = this.docucmentoGeneral.nombre;
                componenteEncontrado.mostrarDocumentoGeneral();
            } else {
                this.mostrarMensajeSuccess('DOCUMENTO NO CARGADO');
            }
        } else {
            this.mostrarMensajeSuccess('DOCUMENTO NO CARGADO');
        }
    }

    cargarArchivo(event) {
        let gruposItem = event.cdocumentoGeneral;
        let item = event.cdocumentoDestino;

        const componenteEncontrado = this.subirDocsRequisitoComponent.find(itemComponent =>
            itemComponent.cdocumentoGeneral === gruposItem && itemComponent.cdocumentoDestino === item
        );

        if (componenteEncontrado) {
            componenteEncontrado.doc = new DocumentoAws(event.nombreDocDestino);
            componenteEncontrado.doc.cdocumento = componenteEncontrado.tbpmRequisitoItem.cdocumento;
            componenteEncontrado.doc.fileextension = event.nombreDocDestino.substr(event.nombreDocDestino.lastIndexOf('.') + 1);
            componenteEncontrado.doc.archivobytes = event.archivoBytes;
            componenteEncontrado.doc.actualizadatos = true;

            componenteEncontrado.ejecutarMantenimientoDocumentoRequisito();
        } else {
            this.mostrarMensajeSuccess('DOCUMENTO NO CARGADO');
        }
    }

    //LIMPIA ARCHIVOS DE LOS GRUPOS PRINCIPALES
    public resetFileUploadGeneral(grupo, index: number) {
        let keyMap = this.getclaveCompuesta(grupo, this.cpersonaDinamica);

        this.reestablecerFileUpload(index);

        if (this.lDocumentosGenerales.has(keyMap)) {
            this.lDocumentosGenerales.delete(keyMap);
        }
    }

    //EN LA LISTA GENERAL EL CDOCUMENTO ES LA CLAVE COMPUESTA DEL LGRUPOS
    public buscarDocumentoGenerales(keyMap: any): DocumentoAws | null {
        return this.lDocumentosGenerales.get(keyMap) || null;
    }


    public verificarDocsGenerales(grupo: any): boolean {
        let keyMap = this.getclaveCompuesta(grupo, this.cpersonaDinamica);
        return this.lDocumentosGenerales.has(keyMap);
    }

    public obtenerNombreGrupo(key: string): string {
        return key.split('/')[1];
    }

    public obtenerPkGrupo(key: string): number {
        return Number(key.split('/')[0]);
    }


    getclaveCompuesta(key: any, personaDinamica: string): string {
        return `${key}-${personaDinamica || 0}`;
    }

}

