import { SelectItem, ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { ComprobanteErroresComponent } from './_comprobanteErrores.component';
import { CompElectronicoProcesadoComponent } from './_compElectronicoProcesado.component';
import { environment } from 'src/environments/environment';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-comp-electronico',
    templateUrl: '_compElectronico.html',
    imports: [SharedModule, CompElectronicoProcesadoComponent, ComprobanteErroresComponent]
})
export class CompElectronicoComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(CompElectronicoProcesadoComponent, { static: true })
    procesados: CompElectronicoProcesadoComponent;

    @ViewChild(ComprobanteErroresComponent, { static: true })
    comprobanteErrores: ComprobanteErroresComponent;

    @Input()
    ingresoventa: any;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TtrbComprobante', 'TTRBCOMPROBANTE', false, true)
        this.componentehijo = this;
    }

    ngOnInit(): void {
        this.llamarnuevo = false;
        super.init();
    }

    ngAfterViewInit(): void {
    }

    crearNuevo() {
        //
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        //
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    consultar() {
        if (this.estaVacio(this.mcampos.cfactura)) {
            this.mostrarMensajeError('CODIGO DE FACTURA REQUERIDO');
            return;
        }
        if (this.estaVacio(this.mfiltrosesp.pk)) {
            this.mostrarMensajeError('FILTROS REQUERIDOS');
            return;
        }

        const conPendientes = this.crearDtoConsulta();
        this.addConsultaPorAlias(this.alias, conPendientes);

        const conProcesados = this.procesados.crearDtoConsulta();
        this.addConsultaPorAlias(this.procesados.alias, conProcesados);

        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();

        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fingreso desc', this.mfiltros, this.mfiltrosesp);
        consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.ccompania = t.ccompania and i.pk.csucursal = t.csucursal');
        consulta.addSubquery('TtrbTipoComprobante', 'nombre', 'ntipocomprobante', 'i.pk = t.ctipocomprobante');
        consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'nestado', 'i.pk.ccatalogo = t.estadosriccat and i.pk.cdetalle = t.estadosricdet');
        this.addConsulta(consulta);

        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
        this.mfiltrosesp.estadosricdet = `not in('AUT')`;
    }


    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.procesados.postQuery(resp);

        this.lregistros.push(...this.procesados.lregistros);
    }

    consultarComprobantesElectronicos() {
        this.mfiltrosesp = {};
        this.procesados.mfiltrosesp = {};
        this.lregistros = [];
        this.procesados.lregistros = [];

        let ccomprobantes = [];
        if (!this.estaVacio(this.ingresoventa.mcampos.ccomprobante)) {
            ccomprobantes.push(this.ingresoventa.mcampos.ccomprobante);
        }


        if (!this.estaVacio(ccomprobantes)) {
            this.mfiltrosesp.pk = `in(${ccomprobantes.join(',')})`;
            this.procesados.mfiltrosesp.pk = `in(${ccomprobantes.join(',')})`;
            this.consultar();
        }
    }

    grabar(): void {
        //
    }

    public postCommit(resp: any, dtoext = null) {
        //
    }

    public emiteFacturaElectronica() {
        if (this.estaVacio(this.ingresoventa.mcampos.cfactura)) {
            return;
        }
        const metadataMantenimiento: any = new Object();
        metadataMantenimiento.CODMODULOORIGEN = this.mod;
        metadataMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        metadataMantenimiento.cmodulo = 15;
        metadataMantenimiento.ctransaccion = 25;
        metadataMantenimiento.cfactura = this.ingresoventa.mcampos.cfactura;
        metadataMantenimiento.enviaremail = true;

        this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: true }); // solo presenta errores.
                if (resp.cod == 'OK') {
                    this.ingresoventa.consultar();
                }
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.grabo = false;
            }
        );
    }

    /* public emiteLiqComprasElectronica() {
         if (this.estaVacio(this.ingresocompra.comprobante.registro.pk.cfacturacompra)) {
             return;
         }
         const metadataMantenimiento: any = new Object();
         metadataMantenimiento.CODMODULOORIGEN = this.mod;
         metadataMantenimiento.CODTRANSACCIONORIGEN = this.tran;
         metadataMantenimiento.cmodulo = 17;
         metadataMantenimiento.ctransaccion = 26;
         metadataMantenimiento.cfactura = this.ingresocompra.comprobante.registro.pk.cfacturacompra;
         metadataMantenimiento.enviaremail = true;
 
         this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
             resp => {
                 this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: true }); // solo presenta errores.
                 if (resp.cod == 'OK') {
                     this.ingresocompra.consultar();
                 }
             },
             error => {
                 this.appService.dtoServicios.manejoError(this.tabid, error);
                 this.grabo = false;
             }
         );
     }*/

    public verificaComprobanteElectronico(ccomprobante) {
        if (this.estaVacio(this.ingresoventa.mcampos.cfactura)) {
            return;
        }
        const metadataMantenimiento: any = new Object();
        metadataMantenimiento.CODMODULOORIGEN = this.mod;
        metadataMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        metadataMantenimiento.cmodulo = 18;
        metadataMantenimiento.ctransaccion = 51;
        metadataMantenimiento.ccomprobante = ccomprobante;
        metadataMantenimiento.enviaremail = true;

        this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: true }); // solo presenta errores.
                if (resp.cod == 'OK') {
                    this.ingresoventa.consultar();
                }
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.grabo = false;
            }
        );
    }

    mostrarErrores(reg) {
        this.comprobanteErrores.mfiltrosigual.pk_ccomprobante = reg.pk;
        this.comprobanteErrores.consultar();
        this.comprobanteErrores.mostrarDialogoGenerico = true;
    }
}
