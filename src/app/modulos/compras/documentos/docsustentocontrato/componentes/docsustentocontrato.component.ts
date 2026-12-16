import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { DocsCargaTransaccionComponent } from '@cima/modulos/documentos/util/docscargatransaccion/componentes/docsCargaTransaccion.component';
import { environment } from 'src/environments/environment';
import { LovProveedorComponent } from '@cima/modulos/proveedores/lov/proveedor/componentes/lov.proveedor.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';

@Component({
    selector: 'app-doc-sustento-comprobante',
    templateUrl: 'docsustentocontrato.html',
    standalone: false
})
export class DocSustentoContratoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(DocsCargaTransaccionComponent, { static: true })
    docsportransaccion: DocsCargaTransaccionComponent;

    //Tipo de proceso

    public mostrarDocumentos = false;

    @ViewChild('lovProveedor', { static: false })
    public lovProveedores: LovProveedorComponent;

    constructor(router: Router, appService: AppService) {
        //super(router, appService, 'TdocTipoRegistro', 'TDOCTIPOREGISTRO', true);
        super(router, appService, 'TadqProveedor', 'TADQPROVEEDOR', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        this.componentedocs = this.docsportransaccion;
        this.componentedocs.cmodulodocs = this.mod;
        this.componentedocs.ctransacciondocs = this.tran;
        //this.componentedocs.consumirClaseVerificarUltimoDoc = true;
        // this.componentedocs.componenteprincipal = this.componentehijo;

    }

    ngAfterViewInit() {
        //this.crearNuevo();
        //this.consultarCatalogos();

    }

    crearNuevo() {
        super.crearNuevo();
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.inicializarArchivos();
        // this.consultarImagenes();
        //const reg = { ...this.registro };
        //this.registro = reg;
        this.componentedocs.valoridrelacionado = this.mcampos.cproveedor + '';
        this.componentedocs.consultarDocumentos();
    }

    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento

        //this.marchivosng['carchivofirma'] = this.archivoFirma;
        //this.marchivosng['carchivofoto'] = this.archivoFoto;
        this.inicializarRutas();
        this.crearDtoMantenimiento();
        super.grabar({ baseurl: environment.ZIMA_CORE_API, multiplecommit: false });
    }


    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }
    public postCommit(resp: any) {
        // super.postCommitEntityBean(resp);
    }

    /*mostrarLovPersona(): void {
        this.lovPersonas.showDialog();
        }*/

    /*fijarLovPersonaSelec(reg: any): void {
     if (reg.registro !== undefined) {
         this.mfiltros.pk_cpersona = reg.registro.cpersona;
         // this.registro.nombre = reg.registro.nombre;
         this.rqMantenimiento.cpersona = reg.registro.cpersona;
         this.rqMantenimiento.mdatos.rutas = this.inicializarRutas(reg.registro.cpersona);
         this.consultar();
         }
         }*/

    inicializarArchivos() {
        /*this.archivoFirma = this.crearNuevoArchivo();
 this.archivoFirma.codigo = this.registro.carchivofirma;
 this.archivoFirma.tamaniomin = 5;
 this.archivoFirma.anchomin = 600;
 
 this.archivoFoto = this.crearNuevoArchivo();
 this.archivoFoto.codigo = this.registro.carchivofoto;
 this.archivoFoto.tamaniomin = 40;
 this.archivoFoto.anchomin = 400;*/
    }
    /*consultarImagenes() {
        this.encerarConsultaImagenes();
        this.addConsultaImagen('carchivofirma', this.archivoFirma.codigo);
        this.addConsultaImagen('carchivofoto', this.archivoFoto.codigo);
        this.ejecutarConsultaImagenes();
        }*/

    /*onSelectArchivoFirma(event) {
     const file = event.files[0];
     this.archivoFirma.nombre = file.name;
     this.archivoFirma.extension = file.name.substr(file.name.lastIndexOf('.') + 1);
     this.archivoFirma.tamanio = file.size / 1024; // bytes/1024
     
     const fReader = new FileReader();
     fReader.addEventListener('loadend', this.actualizaArchivoFirma);
     fReader.readAsDataURL(file);
     }*/
    /*actualizaArchivoFirma = (event) => {
     this.archivoFirma.archivobytes = event.srcElement.result.split('base64,')[1];
     this.actualizaArchivoNg('carchivofirma', this.archivoFirma.archivobytes);
     }*/

    /*onSelectArchivoFoto(event) {
     const file = event.files[0];
     this.archivoFoto.nombre = file.name;
     this.archivoFoto.extension = file.name.substr(file.name.lastIndexOf('.') + 1);
     this.archivoFoto.tamanio = file.size / 1024; // bytes/1024
     
     const fReader = new FileReader();
     fReader.addEventListener('loadend', this.actualizaArchivoFoto);
     fReader.readAsDataURL(file);
     }*/
    /*actualizaArchivoFoto = (event) => {
     this.archivoFoto.archivobytes = event.srcElement.result.split('base64,')[1];
     this.actualizaArchivoNg('carchivofoto', this.archivoFoto.archivobytes);
     }*/

    /*public mostrarCamaraFotoPerfil() {
     this.mostrarDialogoFotoPerfil = true;
     this.camaraComponent.playVideo();
     }
     
     /*public cancelarCamara() {
         this.camaraComponent.stopVideo();
         this.mostrarDialogoFotoPerfil = false;
         }*/

    /*public obtenerCamaraFotoPerfil() {
     this.archivoFoto.archivobytes = this.camaraComponent.obtenerImagenBase64();
     this.actualizaArchivoNg('carchivofoto', this.archivoFoto.archivobytes);
     this.camaraComponent.stopVideo();
     this.mostrarDialogoFotoPerfil = false;
     }*/

    //Agregamos las rutas para los documentos
    inicializarRutas() {
        return {
            anio: String(this.anioactual),
            sucursal: String(this.appService.dtoServicios.mradicacion.csucursal),
            mes: String(this.mesactual),
            dia: String(this.diaactual),
            cproveedor: String(this.mcampos.cproveedor),
        };
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        /*const mfiltrosMetodo: any = { pk_ccatalogo: 9466, activo: true };
        const consultaProf = super.crearConsulta(
            "TgenCatalogoDetalle",
            "Y",
            "t.nombre",
            null,
            null,
            mfiltrosMetodo
            );
            consultaProf.cantidad = 50;
        this.addConsultaCatalogos(
            "METODODEPREC",
            consultaProf,
            this.lprocesoComprobante,
            super.llenaListaCatalogo,
            "pk.cdetalle"
            );
            
            
            this.ejecutarConsultaCatalogos();*/
    }

    public mostrarDocumentosPorProceso() {
        this.componentedocs.mostrarDocsProceso = true;
        this.mostrarDocumentos = true;
    }

    fijarLovProveedorSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.nproveedor = reg.registro.nombre;
            this.mcampos.cproveedor = reg.registro.cpersona;
            this.mfiltrosigual.cpersonaproveedor = reg.registro.cpersona;
            this.mfiltros.pk_cpersona = reg.registro.cpersona;
            this.consultar();

        }
    }

    mostrarLovProveedor(): void {
        this.lovProveedores.showDialog();
    }

}
