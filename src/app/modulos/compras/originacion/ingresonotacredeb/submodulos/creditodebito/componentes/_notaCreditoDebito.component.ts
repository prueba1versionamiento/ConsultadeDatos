import { FileUpload, FileUploadModule } from 'primeng/fileupload';
import { NotaDetalleComponent } from './_notaDetalle.component';
import { IngresoNotaCreDebComponent } from './../../../componentes/ingresoNotaCreDeb.component';
import { ConfirmationService, SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { Archivo, BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovFacutraDetalleComponent } from '@cima/modulos/compras/lov/facturadetalle/componentes/lov.facutraDetalle.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-nota-credeb',
    templateUrl: '_notaCreditoDebito.html',
    standalone: true,
    imports: [SharedModule, LovFacutraDetalleComponent, FileUploadModule, NotaDetalleComponent]
})
export class NotaCreditoDebitoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    ingresoNota: IngresoNotaCreDebComponent;

    @ViewChild(LovFacutraDetalleComponent, { static: true })
    lovfacturadetalle: LovFacutraDetalleComponent;

    @ViewChild('fileuploadNota', { static: false })
    private fileuploadNota: FileUpload;

    @ViewChild(NotaDetalleComponent, { static: true })
    notaDetallle: NotaDetalleComponent;

    public archivoNota: Archivo;
    public lmotivonotatodos = [];
    public lmotivonota: SelectItem[];
    cantidadminima = 1;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TadqFactNotaCreDeb', 'TADQFACTNOTACREDEB', false, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        this.llamarnuevo = false;

        super.init();
        this.mcampos.camposfecha.fcomprobante = null;
        this.inicializarArchivos();
    }

    ngAfterViewInit(): void {
    }

    crearNuevo(escredito: boolean) {
        super.crearNuevo();

        // fijar campos registro
        this.registro.eselectronico = false;
        this.registro.pk.cnotacredeb = this.obtenerSiguienteNumDetalle();
        this.registro.pk.cfacturacompra = this.ingresoNota.comprobante.registro.pk.cfacturacompra;
        this.registro.pk.ccompania = this.ingresoNota.comprobante.registro.pk.ccompania;
        this.registro.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
        this.registro.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.registro.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.registro.mdatos.nsucursal = this.appService.dtoServicios.mradicacion.nsucursal;
        this.registro.mdatos.nagencia = this.appService.dtoServicios.mradicacion.nagencia;
        // this.registro.numautorizacionsri = this.ingresoNota.comprobante.registro.numautorizacionsri;
        this.mostrarDialogo(escredito)
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    eliminarImpuesto(reg: any) {
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
        this.mostrarDialogo(registro.esnotacredito);
    }

    consultar() {
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cfacturacompra', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TtrbMotivoNotaCreDeb', 'nombre', 'nmotivo', 'i.pk = t.cmotivonotacredeb');
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.csucursal');
        consulta.addSubquery('TgenAgencia', 'nombre', 'nagencia', 'i.pk.cagencia = t.cagencia and i.pk.csucursal = t.csucursal');
        consulta.addSubquery('TtrbMotivoNotaCreDeb', 'esmodificacionitems', 'esmodificacionitems', 'i.pk = t.cmotivonotacredeb');
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);

        // fijar tipo nota
        for (const iter of this.lregistros) {
            if (iter.esnotacredito === true) {
                iter.mdatos.tiponota = 'NOTA DE CRÉDITO';
            } else {
                iter.mdatos.tiponota = 'NOTA DE DÉBITO';
            }
        }

        this.inicializarArchivos();
    }

    grabar(): void {
        this.actualizar();
        this.lmantenimiento = []; // Encerar Mantenimiento

        this.marchivosng['carchivoNota'] = this.archivoNota;
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    // validaGrabar() {
    // return super.validaGrabar('NO HA REALIZADO LA VALIDACIÓN DEL FORMULARIO[INFORMACION GENERAL]');
    // }

    public postCommit(resp: any, dtoext = null) {
        super.postCommitEntityBean(resp, dtoext);
    }


    mostrarDialogo(escredito: boolean): void {
        this.lmotivonota = [];
        this.lmotivonota.push({ label: '...', value: null });

        if (!this.estaVacio(this.lmotivonotatodos)) {
            for (const iterator of this.lmotivonotatodos) {
                if (iterator.esnotacredito === escredito) {
                    this.lmotivonota.push({ label: iterator.nombre, value: iterator.pk })
                }
            }
        }

        if (escredito == true) {
            this.registro.mdatos.tiponota = 'NOTA DE CRÉDITO';
            this.registro.esnotacredito = true;
        } else {
            this.registro.mdatos.tiponota = 'NOTA DE DÉBITO';
            this.registro.esnotacredito = false;
        }
        this.mostrarDialogoGenerico = true;
    }

    mostrarLovProductosDetalle() {
        this.lovfacturadetalle.lfacturadetalle = this.ingresoNota.detalle.lregistros;
        this.lovfacturadetalle.consultar();
        this.lovfacturadetalle.showDialog();

    }

    fijarLovProductoSelec(reg: any) {
        if (reg.registro !== undefined) {
            if (this.existeItemDetalle(reg.registro)) {
                this.mostrarMensajeError(`YA EXISTE EL PRODUCTO [ ${reg.registro.mdatos.nombre} ], AUMENTE LA CANTIDAD`);
                return;
            }

            this.notaDetallle.crearNuevo();
            this.notaDetallle.registro.pk.cdetalle = reg.registro.pk.cdetalle;
            this.notaDetallle.registro.pk.cnotacredeb = this.registro.pk.cnotacredeb;
            this.notaDetallle.registro.pk.cfacturacompra = this.registro.pk.cfacturacompra;
            this.notaDetallle.registro.pk.ccompania = this.registro.pk.ccompania;
            this.notaDetallle.registro.cantidad = reg.registro.cantidad;
            this.notaDetallle.registro.mdatos.cantidadmaxima = reg.registro.cantidad;
            this.notaDetallle.registro.preciounitario = reg.registro.preciounitario;
            this.notaDetallle.registro.descuento = reg.registro.descuento;
            this.notaDetallle.registro.subtotal = reg.registro.subtotal;
            this.notaDetallle.registro.total = reg.registro.total;
            this.notaDetallle.registro.mdatos.ncategoria = reg.registro.mdatos.ncategoria;
            this.notaDetallle.registro.mdatos.nproducto = reg.registro.mdatos.nombre;
            this.notaDetallle.actualizar();
            this.notaDetallle.obtenerNotaPorDetalle(this.registro.pk.cnotacredeb)
        }
    }


    verificaModificacionItem(event: any): void {
        for (const iterator of this.lmotivonotatodos) {
            if (event.value === iterator.pk) {
                this.registro.mdatos.nmotivo = iterator.nombre;
                if (iterator.esmodificacionitems === true) {
                    this.registro.mdatos.esmodificacionitems = true;
                    return;
                } else {
                    this.registro.mdatos.esmodificacionitems = false;
                    return;
                }
            }
        }
    }


    /**
    *   totalizar por item
    * @param item
    */
    calcularTotalItem(item) {
        if (item.preciounitario) {
            item.subtotal = (Number(item.preciounitario) * Number(item.cantidad));
            item.total = item.subtotal - item.descuento;
        }
    }

    obtenerSiguienteNumDetalle() {
        let max = 0;
        for (const item of this.lregistros) {
            if (item.pk.cnotacredeb > max) {
                max = item.pk.cnotacredeb;
            }
        }
        max = max + 1;
        return max;
    }

    existeItemDetalle(itemlov) {
        let cdetalle = itemlov.pk.cdetalle;
        let existe = false;
        let lregistronota = this.notaDetallle.obtenerNotaPorDetalle(this.registro.pk.cnotacredeb)
        for (const item of lregistronota) {
            // si tiene cdetalle es inventario, de lo contrario es activo fijo
            if (!this.estaVacio(cdetalle)) {
                if (item.pk.cdetalle == cdetalle) {
                    existe = true;
                    break;
                }
            }
        }
        return existe;
    }

    inicializarArchivos() {
        this.archivoNota = this.crearNuevoArchivo();
        this.archivoNota.codigo = this.registro.carchivoNota;
    }

    onSelectArchivoNota(event) {
        const file = event.files[0];
        this.archivoNota.nombre = file.name;
        this.archivoNota.extension = file.name.substr(file.name.lastIndexOf('.') + 1);
        this.archivoNota.tamanio = file.size / 1024; // bytes/1024

        const fReader = new FileReader();
        fReader.addEventListener('loadend', this.actualizaArchivoNota);
        fReader.readAsDataURL(file);
    }

    actualizaArchivoNota = (event) => {
        this.archivoNota.archivobytes = event.srcElement.result.split('base64,')[1];
        this.fileuploadNota.clear();
    }
}
