import { Component, OnInit, AfterViewInit, ViewChild, Input } from '@angular/core';
import { Router } from '@angular/router';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { RegistrarContabilidadComponent } from './_registrarContabilidad.component';
import { ConfirmationService } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-movimientos-contables',
    templateUrl: 'movimientosContablesVenta.html',
    standalone: true,
    imports: [SharedModule, RegistrarContabilidadComponent, JasperModule],

})
export class MovContaVentaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @Input()
    ingresoventa: any;

    @ViewChild(RegistrarContabilidadComponent, { static: false })
    public paramContab: RegistrarContabilidadComponent;

    @ViewChild('reportecontab', { static: false })
    public jaspercontab: JasperComponent;

    @ViewChild('reportecontabpago', { static: false })
    public jaspercontabpago: JasperComponent;

    public lmovimientos: any = [];

    public mostrarDialogoParamContab = false;

    public mostrarDialogoMovContable = false;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'TvenOperacionTransaccion', 'MOVIMIENTO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
    }

    ngAfterViewInit() {
    }


    crearNuevo() {
        // No existe para el padre
    }

    consultar() {
        if (this.estaVacio(this.mfiltrosigual.pk_coperacion)) {
            super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return;
        }
        // if (this.estaVacio(this.mcampos.fcontable)) {
        //     super.mostrarMensajeError('FECHA CONTABLE REQUERIDA');
        //     return;
        // }

        this.rqConsulta.CODIGOCONSULTA = 'REVERSOVENTAS';
        this.rqConsulta.fechacontable = this.fechaToInteger(this.mcampos.fcontable);
        this.rqConsulta.grabarlog = '1';

        this.crearDtoConsulta();
        super.consultar();
    }

    consultarPorFecha(fcontable: number) {
        if (this.estaVacio(this.mfiltrosigual.pk_coperacion)) {
            super.mostrarMensajeError('NÚMERO DE OPERACIÓN REQUERIDA');
            return;
        }
        if (this.estaVacio(fcontable)) {
            super.mostrarMensajeError('FECHA CONTABLE REQUERIDA');
            return;
        }

        this.rqConsulta.CODIGOCONSULTA = 'REVERSOVENTAS';
        this.rqConsulta.fechacontable = fcontable;
        this.rqConsulta.grabarlog = '1';

        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.freal', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.ctransaccion = t.ctransaccion and i.pk.cmodulo = t.cmodulo');
        consulta.setCantidad(50);
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        // this.mfiltrosigual.ctipooperacion = 'C';
    }

    consultaMovimientos(registro: any) {
        this.rqConsulta.coperacion = registro.pk.coperacion;
        this.rqConsulta.mensajeaconsultar = registro.pk.mensaje;
        this.rqConsulta.fechacontable = registro.fcontable;
        this.rqConsulta.CODIGOCONSULTA = 'MOVIMIENTOSCONTVENTAS';
        this.rqConsulta.grabarlog = '0'; // el log se graba en la consulta principal.
        super.consultar();
    }

    public postQuery(resp: any) {
        if (this.rqConsulta.CODIGOCONSULTA === 'MOVIMIENTOSCONTVENTAS') {
            this.lmovimientos = resp.MOVIMIENTOS;
            this.mostrarDialogoMovContable = true;
        } else {
            super.postQueryEntityBean(resp);
        }
    }

    cerrarDialogoMovContable() {
        this.mostrarDialogoMovContable = false;
    }

    grabar(): void {
    }

    previzualizaContabilidad() {
        this.mostrarDialogoParamContab = true;
        if (this.ingresoventa.comprobante.registro.cestatus == 'BOR') {
            setTimeout(() => {
                this.paramContab.mfiltrosigual.pk_cfactura = this.ingresoventa.comprobante.registro.pk.cfactura;
                this.paramContab.mfiltrosigual.pk_ccompania = this.ingresoventa.comprobante.registro.pk.ccompania;
                this.paramContab.consultar();
            }, 0);
        }
    }

    cerrarPrevizualizaContabilidad() {
        this.mostrarDialogoParamContab = false;
    }

    descargarReporteContab(reg): void {
        this.jaspercontab.nombreReporteJasper = '15/contabilizacion_venta.jasper';
        this.jaspercontab.nombreArchivo = 'COMPROBANTE-CONTABILIZACION-VENTA-' + reg.pk.coperacion + reg.pk.mensaje;

        this.jaspercontab.parametros.coperacion = String(reg.pk.coperacion);
        this.jaspercontab.parametros.mensaje = String(reg.pk.mensaje);
        this.jaspercontab.generaReporteCore();
    }

    descargarReporteContabPago(reg): void {
        this.jaspercontabpago.nombreReporteJasper = '15/contabilizacion_pago.jasper';
        this.jaspercontabpago.nombreArchivo = 'COMPROBANTE-CONTABILIZACION-PAGO-' + reg.pk.coperacion + reg.pk.mensaje;

        this.jaspercontabpago.formatoexportar = 'pdf';
        this.jaspercontabpago.parametros.coperacion = String(reg.pk.coperacion);
        this.jaspercontabpago.parametros.mensaje = String(reg.pk.mensaje);
        this.jaspercontabpago.generaReporteCore();
    }

    iniciaContabilizarFactura() {
        this.confirmationService.confirm({
            message: 'Está seguro  de contabilizar el comprobante?',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.paramContab.grabar();
            }
        });
    }
}
