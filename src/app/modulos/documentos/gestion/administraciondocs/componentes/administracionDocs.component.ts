import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { TreeNode, ConfirmationService } from 'primeng/api';
import { SelectItem } from 'primeng/api';
import { PermisoAreaComponent } from './_permisoArea.component';
import { DocumentoAlfresco } from '@cima/modulos/documentos/util/documentoAlfresco';
import { AlfProfundidad, AlfTipoElemento, AlfTipoDato } from '@cima/modulos/documentos/util/alfresco.enums';
import { LovDocTipoDocComponent } from '@cima/modulos/documentos/lov/doctipodoc/componentes/lov.docTipoDoc.component';
import { PermisoUsuarioComponent } from './_permisoUsuario.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { TreeModule } from 'primeng/tree';
import { SelectButtonModule } from 'primeng/selectbutton';
import { PanelModule } from 'primeng/panel';
import { FileUploadModule } from 'primeng/fileupload';
import { TipoProductoAcfComponent } from '../componentes/_tipoProductoAcf.component';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { AccionesArbolComponent } from '@cima/util/componentes/accionesarbol/componentes/accionesArbol.component';

@Component({
    selector: 'app-admin-docs',
    templateUrl: 'administracionDocs.html',
    standalone: true,
    imports: [SharedModule, AccionesArbolComponent, PanelModule, TreeModule, FileUploadModule, SelectButtonModule, LovDocTipoDocComponent, PdfViewerModule, PermisoUsuarioComponent, PermisoAreaComponent, TipoProductoAcfComponent],
})
export class AdministracionDocsComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(PermisoAreaComponent, { static: true })
    public permisoArea: PermisoAreaComponent;

    @ViewChild(PermisoUsuarioComponent, { static: true })
    public permisoUsuario: PermisoUsuarioComponent;

    @ViewChild(LovDocTipoDocComponent, { static: false })
    private lovDocTipoDoc: LovDocTipoDocComponent;

    public lcategoria: SelectItem[] = [{ label: '...', value: null }];

    public lestado: SelectItem[] = [{ label: '...', value: null }];

    public root: any = [];

    public nodoSeleccionado: TreeNode = { data: { reg: { propiedades: {} } } };

    private nuevoNodo: TreeNode;

    public tipoElemento: SelectItem[];

    public tipoElementoCrear: AlfTipoElemento;

    public documentoAlfresco: DocumentoAlfresco = new DocumentoAlfresco(null, null);

    public documentoAlfrescoHistoria: DocumentoAlfresco = new DocumentoAlfresco(null, null);

    public archivoActual: any = {};

    public lCamposTipoDocumento = [];

    public lTipoDocumento: any = [];

    public lHistoriaDocumento: any = [];

    public existeCarpetaModelo = false;

    public ALFTIPODATO = AlfTipoDato;

    public pdfSrc: any;

    public mostrarDialogoTipoCrear = false;

    public mostrarDialogoCrearCarpeta = false;

    public mostrarDialogoCrearDocumento = false;

    public mostrarDialogoVisor = false;

    public mostrarDialogoHistorial = false;

    public mostrarDialogoHistoriaItem = false;


    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'DocumentoAlfresco', 'DOCUMENTOALFRESCO', false);
        this.componentehijo = this;
    }

    async ngOnInit() {
        super.init(this.formFiltros);
        this.permisoArea.componenteprincipal = this.componentehijo;
        this.permisoUsuario.componenteprincipal = this.componentehijo;

        // this.registro = new DocumentoAlfresco(null, null);

        this.llamarnuevo = false;
        this.tipoElemento = [];
        this.tipoElemento.push({ label: 'Carpeta', value: AlfTipoElemento.FOLDER });
        this.tipoElemento.push({ label: 'Documento', value: AlfTipoElemento.FILE });
    }

    ngAfterViewInit() {
        this.consultarCatalogos();
        this.buscarCarpetaInicial("cm:gobierno_x0020_corporativo", true, AlfProfundidad.ELEMENTO, AlfTipoElemento.FOLDER);
    }

    crearNuevo() {
        this.mostrarDialogoTipoCrear = true;
        this.tipoElementoCrear = null;
        super.crearnuevoRegistro();
        // this.registro = new DocumentoAlfresco(null, null);
    }

    crearElemento() {
        this.documentoAlfresco = new DocumentoAlfresco('', this.appService.dtoServicios.mradicacion.cusuario);
        this.documentoAlfresco.esnuevo = true;
        this.archivoActual = {};

        if (this.estaVacio(this.tipoElementoCrear)) {
            this.mostrarMensajeError('ELEGIR TIPO DE ELEMENTO A CREAR');
            return;
        }

        this.limpiarMensajes();
        this.mostrarDialogoTipoCrear = false;

        this.lCamposTipoDocumento = [];
        if (this.tipoElementoCrear == AlfTipoElemento.FOLDER) {
            this.documentoAlfresco['tipo'] = 'cm:folder';
            this.mostrarDialogoCrearCarpeta = true;
            this.nuevoNodo = {
                data: {
                    nombre: '',
                    reg: this.documentoAlfresco,
                    // regAcf: this.tipoprodacf.registro,
                    type: 'Folder'
                }
            };
        } else {
            this.documentoAlfresco['tipo'] = 'cm:content';
            this.mostrarDialogoCrearDocumento = true;
            this.nuevoNodo = {
                data: {
                    nombre: '',
                    reg: this.documentoAlfresco,
                    // regAcf: this.tipoprodacf.registro,
                    type: 'Document'
                }
            };
        }
    }

    cancelarCrearElemento() {
        this.mostrarDialogoTipoCrear = false;
    }

    cancelarDialogoCrearCarpeta() {
        this.mostrarDialogoCrearCarpeta = false;
    }

    cancelarDialogoCrearElemento() {
        this.mostrarDialogoCrearDocumento = false;
    }

    cancelarDialogoHistorial() {
        this.mostrarDialogoHistorial = false;
    }

    cancelarDialogoHistoriaItem() {
        this.mostrarDialogoHistoriaItem = false;
    }

    crearCarpetaAlfresco() {
        const rqMantenimiento: any = {};
        rqMantenimiento.CODMODULOORIGEN = this.mod;
        rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        rqMantenimiento.cmodulo = 36;
        rqMantenimiento.ctransaccion = 100;
        rqMantenimiento.accion = 'crearCarpeta';
        rqMantenimiento.xPathPadre = this.nodoSeleccionado.data.reg.xPathLocation;
        rqMantenimiento.DOCUMENTOALFRESCO = this.documentoAlfresco;


        this.appService.dtoServicios.ejecutarRestMantenimiento(rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.limpiarMensajes();
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                this.enproceso = false;
                this.grabo = true;
                if (resp.cod === 'OK') {
                    this.consultarNodoDocumentosGestor(this.nodoSeleccionado.data.reg.xPathLocation, false, this.nodoSeleccionado, AlfProfundidad.INMEDIATO, AlfTipoElemento.TODOS);

                    this.mostrarDialogoCrearCarpeta = false;
                    // this.crearnuevoRegistro();
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp);
                }
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.enproceso = false;
                this.grabo = false;
            }
        );
    }

    subirDocumentoAlfresco() {
        const rqMantenimiento: any = {};
        rqMantenimiento.CODMODULOORIGEN = this.mod;
        rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        rqMantenimiento.cmodulo = 36;
        rqMantenimiento.ctransaccion = 100;
        rqMantenimiento.accion = 'subirDocumento';
        rqMantenimiento.xPathPadre = this.nodoSeleccionado.data.reg.xPathLocation;
        rqMantenimiento.DOCUMENTOALFRESCO = this.documentoAlfresco;


        this.appService.dtoServicios.ejecutarRestMantenimiento(rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.limpiarMensajes();
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                this.enproceso = false;
                this.grabo = true;
                if (resp.cod === 'OK') {
                    if (this.documentoAlfresco.esnuevo) {
                        this.consultarNodoDocumentosGestor(this.nodoSeleccionado.data.reg.xPathLocation, false, this.nodoSeleccionado, AlfProfundidad.INMEDIATO, AlfTipoElemento.TODOS);
                    } else {
                        this.consultarNodoDocumentosGestor(this.nodoSeleccionado.data.reg.xPathLocationPadre, false, this.nodoSeleccionado.parent, AlfProfundidad.INMEDIATO, AlfTipoElemento.TODOS);
                    }
                    this.grabar();
                    // this.crearnuevoRegistro();
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp);
                }
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.enproceso = false;
                this.grabo = false;
            }
        );
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
        // this.tipoprodacf.eliminar();
        // Se eliminan los registros hijos del nodo a eliminar
        // this.eliminarRegistrosNodos(this.nodoSeleccionado);

        // Se eliminan los nodos hijos del nodo a eliminar
        this.nodoSeleccionado.parent.children = this.nodoSeleccionado.parent.children.filter(n => n.data.reg.idreg !== this.nodoSeleccionado.data.reg.idreg);
        this.root = [...this.root];
    }

    cancelar() {
        super.cancelar();
        // this.tipoprodacf.cancelar();
        this.nuevoNodo = null;
    }

    public selectRegistro(nodo: TreeNode, abrirDialogo = true) {
        this.nodoSeleccionado = nodo;
        this.documentoAlfresco = this.nodoSeleccionado.data.reg;

        this.permisoArea.lregistros = [];
        this.permisoUsuario.lregistros = [];
        this.permisoArea.mfiltrosigual.pk_noderef = this.documentoAlfresco.id;
        this.permisoUsuario.mfiltrosigual.pk_noderef = this.documentoAlfresco.id;

        if (this.nodoSeleccionado.data.reg.tipo == "cm:folder") {
            if (abrirDialogo) {
                this.mostrarDialogoCrearCarpeta = true;
            }
        } else {
            this.findCamposTipoDocumento();
            this.permisoArea.consultar();
            this.permisoUsuario.consultar();
            if (abrirDialogo) {
                this.mostrarDialogoCrearDocumento = true;
            }
        }
    }

    public selectRegistroHistoria(docHistoria) {
        this.documentoAlfrescoHistoria = new DocumentoAlfresco(null, null);
        Object.assign(this.documentoAlfrescoHistoria, docHistoria);

        this.findCamposTipoDocumento(true);
        this.mostrarDialogoHistoriaItem = true;
    }

    public onSeleccionaNodo(event) {
        this.selectRegistro(event.node, false);
    }

    consultar() {

    }

    grabar(): void {
        this.lmantenimiento = [];

        // this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        // this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        // this.rqMantenimiento.cmodulo = 36;
        // this.rqMantenimiento.ctransaccion = 100;
        // this.rqMantenimiento.accion = 'subirDocumento';
        // this.rqMantenimiento.xPathPadre = this.nodoSeleccionado.data.reg.xPathLocation;
        // this.rqMantenimiento.DOCUMENTOALFRESCO = this.documentoAlfresco;

        super.addMantenimientoPorAlias(this.permisoArea.alias, this.permisoArea.getMantenimiento(1, false));
        super.addMantenimientoPorAlias(this.permisoUsuario.alias, this.permisoUsuario.getMantenimiento(2, false));

        super.grabar();
    }

    public crearDtoMantenimiento() {

    }

    public postCommit(resp: any) {
        // super.postCommitEntityBean(resp);
        // this.postCommitNodosArbol(resp, this.root[0]);

        // this.tipoprodacf.postCommit(resp, this.getDtoMantenimiento(this.tipoprodacf.alias));
        // this.tipoprodacf.postCommitNodosArbol(resp, this.root[0], 'regAcf');
        if (resp.cod === 'OK') {
            this.mostrarDialogoCrearDocumento = false;
        }

        this.permisoArea.postCommit(resp, this.getDtoMantenimiento(this.permisoArea.alias));
        this.permisoUsuario.postCommit(resp, this.getDtoMantenimiento(this.permisoUsuario.alias));
    }

    public buscarCarpetaInicial(xPathLocation: string, isCompletarBasePath: boolean, profundidad: AlfProfundidad, tipoElemento: AlfTipoElemento) {
        const rqConsulta: any = new Object();
        rqConsulta.CODMODULOORIGEN = this.mod;
        rqConsulta.CODTRANSACCIONORIGEN = this.tran;
        rqConsulta.cmodulo = '36';
        rqConsulta.ctransaccion = '50';
        rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOS';
        rqConsulta.accion = 'findDocumentosGestorXPathLocation';
        rqConsulta.xPathLocation = xPathLocation;
        rqConsulta.isCompletarBasePath = isCompletarBasePath;
        rqConsulta.profundidad = profundidad;
        rqConsulta.tipoElemento = tipoElemento;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    if (resp.ldocumentosencontrados.length > 0) {
                        this.existeCarpetaModelo = true;

                        let doc = new DocumentoAlfresco(null, null);
                        Object.assign(doc, resp.ldocumentosencontrados[0]);
                        doc['mdatos'] = {};
                        doc['mcampos'] = {};
                        if (doc.tipo !== 'cm:folder') {
                            doc['eshoja'] = true;
                        }
                        this.root = [
                            {
                                expandedIcon: "pi pi-folder-open",
                                collapsedIcon: "pi pi-folder",
                                data: {
                                    nombre: doc.propiedades['cm:name'],
                                    titulo: doc.propiedades['cm:title'],
                                    reg: doc,
                                    type: 'Folder',
                                    esRoot: true
                                },
                                expanded: true,
                                children: []
                            }
                        ];
                        this.consultarNodoDocumentosGestor(doc.xPathLocation, false, this.root[0], AlfProfundidad.INMEDIATO, AlfTipoElemento.TODOS);
                    }
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    public consultarNodo(event) {
        if (event.node) {
            this.consultarNodoDocumentosGestor(event.node.data.reg.xPathLocation, false, event.node, AlfProfundidad.INMEDIATO, AlfTipoElemento.TODOS);
        }
    }

    public consultarNodoDocumentosGestor(xPathLocationCarpeta: string, isCompletarBasePath: boolean, nodo: TreeNode, profundidad: AlfProfundidad, tipoElemento: AlfTipoElemento) {
        const rqConsulta: any = new Object();
        rqConsulta.CODMODULOORIGEN = this.mod;
        rqConsulta.CODTRANSACCIONORIGEN = this.tran;
        rqConsulta.cmodulo = '36';
        rqConsulta.ctransaccion = '50';
        rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOS';
        rqConsulta.accion = 'findDocumentosGestorXPathLocation';
        rqConsulta.xPathLocation = xPathLocationCarpeta;
        rqConsulta.isCompletarBasePath = isCompletarBasePath;
        rqConsulta.profundidad = profundidad;
        rqConsulta.tipoElemento = tipoElemento;

        nodo.children = [];
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    if (resp.ldocumentosencontrados.length > 0) {
                        this.llenarNodoDocumentos(nodo, resp.ldocumentosencontrados);
                        nodo.expanded = true;
                        this.root = [...this.root];
                    }
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    public consultarHistorialDocumentoGestor(xPathLocation: string) {
        const rqConsulta: any = new Object();
        rqConsulta.CODMODULOORIGEN = this.mod;
        rqConsulta.CODTRANSACCIONORIGEN = this.tran;
        rqConsulta.cmodulo = '36';
        rqConsulta.ctransaccion = '50';
        rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOS';
        rqConsulta.accion = 'findHistorialDocumento';
        rqConsulta.xPathLocation = xPathLocation;

        this.lHistoriaDocumento = [];
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    if (resp.ldocumentosencontrados.length > 0) {
                        this.lHistoriaDocumento = resp.ldocumentosencontrados;
                        this.mostrarDialogoHistorial = true;
                    }
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    private llenarNodoDocumentos(nodo, lchildren): TreeNode {
        for (const i in lchildren) {
            if (lchildren.hasOwnProperty(i)) {
                const item: any = lchildren[i];
                this.cargarItemNodo(nodo.children, item);
            }
        }
        return nodo as TreeNode;
    }

    private cargarItemNodo(rootlist: any[], item: any) {
        // const itemTipoProd = this.obtenerAcfTipoProducto(parent);
        let doc = new DocumentoAlfresco(null, null);
        Object.assign(doc, item);

        doc['mdatos'] = {};
        doc['mcampos'] = {};
        if (doc.tipo !== 'cm:folder') {
            doc['eshoja'] = true;
        }
        if (!doc['eshoja']) {
            const treeparent = {
                expandedIcon: "pi pi-folder-open",
                collapsedIcon: "pi pi-folder",
                data: {
                    nombre: doc.nombre,
                    reg: doc,
                    // regAcf: itemTipoProd,
                    type: 'Folder',
                },
                expanded: false,
                leaf: false,
                children: []
            };
            rootlist.push(treeparent);
        } else {
            const treeparent = {
                "icon": "pi pi-file",
                data: {
                    nombre: doc.nombre,
                    reg: doc,
                    // regAcf: itemTipoProd,
                    type: 'Document'
                }
            };
            rootlist.push(treeparent);
        }
    }

    public listenerUpload(event) {
        this.archivoActual = event.files[0];
        this.documentoAlfresco.nombre = this.archivoActual.name;
        this.nombreArchivoGeneral = this.archivoActual.name;
        this.documentoAlfresco.setPropiedadCampo("cm:name", this.documentoAlfresco.nombre, AlfTipoDato.STRING);
        if (!this.documentoAlfresco.esnuevo) {
            // doc = this.api.findOneByXPathLocation(tdocreg.xpathdocumento);
            // this.documentoAlfresco.xPathLocation = this.documentoAlfresco.xPathLocation;
            // this.documentoAlfresco.cdocumento = tdocreg.pk;
            // this.documentoAlfresco.csecuenciaparam = tdocreg.csecuenciaparam;
            // this.documentoAlfresco.idrelacionado = tdocreg.idrelacionado;
        } else {
            // this.documentoAlfresco.modificadoPor = this.appService.dtoServicios.mradicacion.cusuario;
            // this.documentoAlfresco.cdocumento = tdocreg.pk;
            // this.documentoAlfresco.csecuenciaparam = tdocreg.csecuenciaparam;
            // this.documentoAlfresco.idrelacionado = tdocreg.idrelacionado;
        }

        this.documentoAlfresco.addCampo('fileextension', this.archivoActual.name.substr(this.archivoActual.name.lastIndexOf('.') + 1));

        const fReaderBase64 = new FileReader();
        fReaderBase64.addEventListener('loadend', (eventend) => {
            this.documentoAlfresco.archivobytes = eventend.srcElement['result'].split('base64,')[1];
            this.documentoAlfresco.actualizadatos = true;
            this.mostrarMensajeSuccess('DOCUMENTO CARGADO LOCALMENTE');
        });
        fReaderBase64.readAsDataURL(this.archivoActual);
    }

    private obtenerAcfTipoProducto(parent) {
        // let reg = null;
        // for (const item of this.tipoprodacf.lregistros) {
        //     if (item.pk.cmodulo === parent.pk.cmodulo && item.pk.cproducto === parent.pk.cproducto && item.pk.ctipoproducto === parent.pk.ctipoproducto) {
        //         reg = item;
        //         break;
        //     }
        // }
        // if (reg == null) {
        //     this.tipoprodacf.crearNuevo();
        //     this.tipoprodacf.registro.pk.ctipoproducto = parent.pk.ctipoproducto;
        //     this.tipoprodacf.actualizar();
        //     for (const item of this.tipoprodacf.lregistros) {
        //         if (item.pk.cmodulo === parent.pk.cmodulo && item.pk.cproducto === parent.pk.cproducto && item.pk.ctipoproducto === parent.pk.ctipoproducto) {
        //             reg = item;
        //             break;
        //         }
        //     }
        // }
        // return reg;
    }

    actualizaDatosRegActf(nodo, regAcfPadre) {
        // this.tipoprodacf.selectRegistro(nodo.data.regAcf);
        // this.tipoprodacf.registro.mesesvidautil = regAcfPadre.mesesvidautil;
        // this.tipoprodacf.registro.cdetallemetododeprec = regAcfPadre.cdetallemetododeprec;
        // this.tipoprodacf.registro.cdetallefechadeprec = regAcfPadre.cdetallefechadeprec;
        // // this.tipoprodacf.registro.cfrecuenciadeprec = regAcfPadre.cfrecuenciadeprec;

        // // this.tipoprodacf.registro.ccuenta = regAcfPadre.ccuenta;
        // // this.tipoprodacf.registro.cuentadepreciacion = regAcfPadre.cuentadepreciacion;
        // // this.tipoprodacf.registro.cuentagastodepreciacion = regAcfPadre.cuentagastodepreciacion;

        // this.tipoprodacf.registro.ctipoproductocampo = regAcfPadre.pk.ctipoproducto;

        // this.tipoprodacf.actualizar();

        // // Actualiza registro tacftipoproducto en nodo
        // // nodo.data.regAcf = this.tipoprodacf.registro;
        // this.actualizaNodoSeleccionado(nodo, this.tipoprodacf.registro, 'regAcf');
    }

    obtenerTipo(tipo) {
        for (const item of this.lTipoDocumento) {
            if (item.alfctipodocumento === tipo) {
                return item;
            }
        }
        return {};
    }

    mostrarLovTipoDocumento(): void {
        this.lovDocTipoDoc.showDialog();
    }

    fijarLovTipoDocumento(reg: any): void {
        if (reg.registro !== undefined) {
            this.documentoAlfresco.mcampos.nmodelo = reg.registro.mdatos.nmodelo;
            this.documentoAlfresco.mcampos.ntipodocumento = reg.registro.nombre;
            this.documentoAlfresco.mcampos.cmodelo = reg.registro.pk.cmodelo;
            this.documentoAlfresco.mcampos.ctipodocumento = reg.registro.pk.ctipodocumento;
            this.documentoAlfresco.tipo = reg.registro.alfctipodocumento;
            this.findCamposTipoDocumento();
        }
    }

    public visualizarDocumento(doc: DocumentoAlfresco) {
        this.downloadDocumentByXPathLocation(doc, true, null);
    }

    public visualizarDocumentoHistoria(docHistoria: DocumentoAlfresco) {
        this.downloadDocumentByXPathLocation(this.nodoSeleccionado.data.reg, true, docHistoria);
    }

    public downloadDocumentByXPathLocation(doc: DocumentoAlfresco, esvisor: boolean, docHistoria: DocumentoAlfresco) {
        const rqConsulta: any = new Object();
        rqConsulta.CODMODULOORIGEN = this.mod;
        rqConsulta.CODTRANSACCIONORIGEN = this.tran;
        rqConsulta.cmodulo = '36';
        rqConsulta.ctransaccion = '50';
        rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOS';
        rqConsulta.accion = 'downloadDocumentByXPathLocation';
        rqConsulta.idGestor = doc.id;
        if (!this.estaVacio(docHistoria)) {
            rqConsulta.idGestorHistoria = docHistoria.id;
        }

        if (doc == null) {
            rqConsulta.descargadocalfresco = true;
        }
        if (esvisor) {
            rqConsulta.convertir = true;
        }

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    if (resp.documentoalfresco != null) {
                        doc = new DocumentoAlfresco('', '');
                        doc = Object.assign(doc, resp.documentoalfresco);
                    }
                    if (resp.documentodescargado != null) {
                        if (esvisor) {
                            if (doc.nombre.lastIndexOf('.pdf') >= 0 || resp.convertido) {
                                this.pdfSrc = this.base64ToArrayBuffer(resp.documentodescargado);
                                this.mostrarDialogoVisor = true;
                            } else {
                                if (doc.nombre.lastIndexOf('.pdf') < 0) {
                                    this.mostrarMensajeWarn('SOLO SE PUEDE VISUALIZAR ARCHIVOS PDF O CONVERTIDOS');
                                    return;
                                }
                            }
                        } else {
                            this.descargarBytes(resp.documentodescargado, null, doc.nombre);
                        }
                    } else {
                        this.mostrarMensajeInfo('DOCUMENTO AUN NO DISPONIBLE EN EL GESTOR DOCUMENTAL');
                    }
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    public base64ToArrayBuffer(base64) {
        const binary_string = window.atob(base64);
        const len = binary_string.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binary_string.charCodeAt(i);
        }
        return bytes.buffer;
    }

    public findCamposTipoDocumento(esHistoria = false) {
        this.lCamposTipoDocumento = [];
        const rqConsulta: any = new Object();
        rqConsulta.CODMODULOORIGEN = this.mod;
        rqConsulta.CODTRANSACCIONORIGEN = this.tran;
        rqConsulta.cmodulo = '36';
        rqConsulta.ctransaccion = '50';
        rqConsulta.CODIGOCONSULTA = 'CONSULTADOCUMENTOS';
        rqConsulta.accion = 'findCamposTipoDocumento';
        rqConsulta.cmodelo = this.documentoAlfresco.mcampos.cmodelo;
        rqConsulta.ctipodocumento = this.documentoAlfresco.mcampos.ctipodocumento;
        if (esHistoria) {
            rqConsulta.alftipo = this.documentoAlfrescoHistoria.tipo;
        } else {
            rqConsulta.alftipo = this.documentoAlfresco.tipo;
        }

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.lCamposTipoDocumento = resp.lcampostipodocumento;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    consultarCatalogos() {
        this.encerarConsultaCatalogos();

        const consultaTipoDoc = super.crearConsulta('TdocTipoDocumento', 'Y', 't.nombre', null, null, null);
        consultaTipoDoc.cantidad = 1000;
        this.addConsultaCatalogos('TIPODOCUMENTO', consultaTipoDoc, this.lTipoDocumento, super.llenaListaCatalogo, 'alfctipodocumento');

        const consultaArea = super.crearConsulta('TgenArea', 'Y', 't.nombre', {}, {}, { "activo": 1 });
        consultaArea.cantidad = 1000;
        this.addConsultaCatalogos('AREA', consultaArea, this.permisoArea.lareas, super.llenaListaCatalogo, 'pk.carea');

        const mfiltrosCategoria: any = { 'pk_ccatalogo': 9376 };
        const consultaCategoria = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosCategoria);
        consultaCategoria.cantidad = 50;
        this.addConsultaCatalogos('CATEGORIA', consultaCategoria, this.lcategoria, super.llenaListaCatalogo, 'pk.cdetalle');

        const mfiltrosEstado: any = { 'pk_ccatalogo': 9377 };
        const consultaEstado = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosEstado);
        consultaCategoria.cantidad = 50;
        this.addConsultaCatalogos('ESTADO', consultaEstado, this.lestado, super.llenaListaCatalogo, 'pk.cdetalle');

        this.ejecutarConsultaCatalogos();
    }

    public postQueryCatalogos(resp: any) {
        if (resp.cod === 'OK') {
            this.lTipoDocumento = resp.TIPODOCUMENTO;
            this.lTipoDocumento.push({ nombre: 'CARPETA', alfctipodocumento: "cm:folder" });
            this.lTipoDocumento.push({ nombre: 'DOCUMENTO', alfctipodocumento: "cm:content" });
        }
    }
}
