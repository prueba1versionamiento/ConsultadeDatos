import { SelectItem } from 'primeng/api';
import { AltaDenominacionComponent } from './../../../../caja/altadenominacion/componentes/altaDenominacion.component';
import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ElementRef } from '@angular/core';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { environment } from 'src/environments/environment';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-pago',
  templateUrl: 'pagoextraordinario.html',
  standalone: true,
  imports: [SharedModule, LovOperCarteraComponent, AltaDenominacionComponent, ImprimirComponent, JasperModule],
})
export class PagoExtraordinarioComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovOperCarteraComponent, { static: false })
  private lovOperacion: LovOperCarteraComponent;

  @ViewChild(AltaDenominacionComponent, { static: false })
  private billetes: AltaDenominacionComponent;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  @ViewChild('tblpago', { static: false }) tblpago: ElementRef;

  @ViewChild(ImprimirComponent, { static: false })
  private imprimir: ImprimirComponent;

  consultaRubros = true;
  public total = 0;
  public controlDescargaReporte = false;
  public lfechas: SelectItem[] = [{ label: '...', value: null }];

  mostrarPasoaVigente = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'DtoRubro', 'RUBROS', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.rqMantenimiento.mantieneplazo = 1;
    this.mcampos.ctabla = 1;
    this.mcampos.imprimirsolicitud = false;
  }

  ngAfterViewInit() {
  }

  // Inicia CONSULTA *********************

  consultar() {
    this.rqConsulta.mdatos.CODIGOCONSULTA = 'RUBROSTRANSACCION';
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (this.consultaRubros) {
      super.postQueryEntityBean(resp);
    } else {
      const objresp = resp['VISTA'];
      if (objresp !== undefined) {
        this.mcampos.npersona = objresp.nombre;
      }
    }
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.estaVacio(this.mcampos.coperacion)) {
      this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
      return;
    }
    if (this.estaVacio(this.mcampos.finiciopagos)) {
      this.mostrarMensajeError('FECHA DE INICIO DE PAGOS REQUERIDA');
      return;
    }
    if (this.estaVacio(this.rqMantenimiento.monto)) {
      this.mostrarMensajeError('MONTO REQUERIDO');
      return;
    }

    if (!this.billetes.validarBilletes()) {
      return;
    }
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.coperacion = this.mcampos.coperacion;

    let a = this.mcampos.finiciopagos.replaceAll('-', '');
    a = parseInt(a);
    this.rqMantenimiento.finiciopagos = a;
    this.crearDtoMantenimiento();
    super.addMantenimientoPorAlias(this.billetes.alias, this.billetes.getMantenimiento(2));

    super.grabar({ multiplecommit: false });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1, true);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
    if (resp.cod === 'OK') {
      this.controlDescargaReporte = true;
      this.imprimir.ejecutar(resp, true);
    } else {
      this.mostrarPasoaVigente = true;
    }
  }

  /**
   * La consulta se ejecuta en lov de operaciones vista.
   */
  public manejarDatosLovOperacionCartera(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.cpersona = resp.OPERACION[0].cpersona;
    this.mcampos.identificacion = resp.OPERACION[0].identificacion;
    this.mcampos.tipoidentificacion = resp.OPERACION[0].tipoidentificacion;
    this.mcampos.npersona = resp.OPERACION[0].n_persona;
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    this.consultarDatosOperacion();
    this.mostrarPasoaVigente = false;
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionCartera(): void {
    this.lovOperacion.mfiltrosesp.cestatus = 'in (\'VIG\',\'VEN\',\'CAS\')';
    this.lovOperacion.showDialogPersona();
  }

  /**Retorno de lov de operacion de cartera. */
  fijarLovOperacionCarteraSelec(reg: any): void {
    this.mcampos.cpersona = reg.registro.mcampos.cpersona;
    this.mcampos.identificacion = reg.registro.mcampos.identificacion;
    this.mcampos.tipoidentificacion = reg.registro.mcampos.tipoidentificacion;
    this.mcampos.npersona = reg.registro.mcampos.npersona;
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cmoneda = reg.registro.cmoneda;
    this.consultarDatosOperacion();
    this.mostrarPasoaVigente = false;
  }


  public consultarDatosOperacion() {
    const rqConsulta: any = new Object();
    rqConsulta.CODIGOCONSULTA = 'SALDOALAFECHACARTERA';
    rqConsulta.coperacion = this.mcampos.coperacion;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          this.lfechas = [{ label: "...", value: null }];
          this.mcampos.ctabla = resp.CTABLA;
          this.mcampos.valor = resp.SALDO[0].saldo;
          this.mcampos.valorcuota = resp.OPERACION[0].valorcuota;
          this.mcampos.fvenultcuota = resp.FVENLTIMACUOTA;
          this.mcampos.fvenproximacuota = resp.FVENPROXIMACUOTA;
          if (!this.estaVacio(resp.FVENPROXIMACUOTA)) {
            this.lfechas.push({ label: resp.FVENPROXIMACUOTA, value: resp.FVENPROXIMACUOTA });
          }
          if (!this.estaVacio(resp.FVENCIMIENTOCUOTASIG)) {
            this.lfechas.push({ label: resp.FVENCIMIENTOCUOTASIG, value: resp.FVENCIMIENTOCUOTASIG });
          }

          if (this.tran === 2) {
            this.mcampos.finiciopagos = this.lfechas[1].value;
          }

          if (resp.CTABLA === 1) {
            this.rqMantenimiento.valorcuota = this.mcampos.valorcuota;
            this.rqMantenimiento.mantieneplazo = 0;
          }
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  public actualizarMonto() {
    this.rqMantenimiento.monto = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        this.rqMantenimiento.monto = this.rqMantenimiento.monto + this.lregistros[i].monto;
      }
    }
    return this.rqMantenimiento.monto;
  }

  /**Fija el valor de la cuota por defecto. */
  public actualizaValorCuota() {
    this.rqMantenimiento.valorcuota = null;
    if (this.rqMantenimiento.mantieneplazo === '0') {
      this.rqMantenimiento.valorcuota = this.mcampos.valorcuota;
    }

  }

  mostrarDetalleBilletes(): void {
    this.billetes.mostrarDialogo();
  }

  fijarValorBilletes(data: any) {
  }

  public descargarReporte() {
    if (!this.controlDescargaReporte) {
      this.mostrarMensajeError("SE REQUIERE GRABAR LA TRANSACCIÓN PARA GENERAR EL REPORTE");
      return;
    }
    this.jasper.nombreReporteJasper = '7/abonopagoefectivo.jasper';
    this.jasper.nombreArchivo = 'SOLICITUD_Abono_pago_efectivo';

    this.jasper.parametros.fechaemision = this.appService.dtoServicios.mradicacion['fcontable'];
    this.jasper.parametros.sucursalemision = this.appService.dtoServicios.mradicacion['csucursal'].toString();
    this.jasper.parametros.nompersona = this.mcampos.npersona;
    this.jasper.parametros.cedula = this.mcampos.identificacion;
    this.jasper.parametros.numoperacion = this.mcampos.coperacion;
    this.jasper.parametros.valorpagar = this.rqMantenimiento.monto.toString();
    this.jasper.parametros.reestructuracion = this.rqMantenimiento.mantieneplazo.toString();
    this.jasper.parametros.codpersona = this.mcampos.cpersona;
    this.jasper.generaReporteCore();
  }

  public ejecutarTransaccion() {
    //mensajes de error validaciones de datos

    if (this.estaVacio(this.mcampos.coperacion)) {
      this.mostrarMensajeError("NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA");
      return;
    }

    const metadataMantenimiento: any = new Object();
    metadataMantenimiento.CODMODULOORIGEN = this.mod;
    metadataMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    metadataMantenimiento.cmodulo = 7;
    metadataMantenimiento.ctransaccion = 68;
    metadataMantenimiento.coperacion = this.mcampos.coperacion;

    this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
      resp => {
        this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: true }); // solo presenta errores.
        if (resp.cod == 'OK') {
          this.mostrarPasoaVigente = false;
        }
      },
      error => {
        this.appService.dtoServicios.manejoError(this.tabid, error);
        this.mostrarPasoaVigente = true;
      }
    );
  }

}
