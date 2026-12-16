import { AltaDenominacionComponent } from './../../../../caja/altadenominacion/componentes/altaDenominacion.component';
import { Component, OnInit, ViewChild, AfterViewInit, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperCarteraComponent } from '@cima/modulos/cartera/lov/oper/componentes/lov.operCartera.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
  selector: 'app-pagoanticipado',
  templateUrl: 'pagoAnticipado.html',
  standalone: true,
  imports: [SharedModule, LovOperCarteraComponent, JasperModule, LovCuentasContablesComponent, AltaDenominacionComponent],
})
export class PagoAnticipadoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovOperCarteraComponent, { static: false })
  private lovOperacion: LovOperCarteraComponent;

  @ViewChild(LovCuentasContablesComponent, { static: false })
  private lovCtaContable: LovCuentasContablesComponent;

  @ViewChild('lavado', { static: false })
  public lavado: JasperComponent;

  @ViewChild(AltaDenominacionComponent, { static: false })
  private billetes: AltaDenominacionComponent;

  @ViewChild(ImprimirComponent, { static: false })
  private imprimir: ImprimirComponent;


  @ViewChild('tblpago', { static: false }) tblpago: ElementRef;

  consultaRubros = true;
  public controllavado = false;
  public licitudfondos = false;
  public lcuotas: any = [];
  public mtotales: any = {};
  public total = 0;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'DtoRubro', 'RUBROS', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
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

    if (!this.billetes.validarBilletes()) {
      return;
    }

    this.lmantenimiento = []; // Encerar Mantenimiento
    this.rqMantenimiento.coperacion = this.mcampos.coperacion;
    this.rqMantenimiento.monto = this.mcampos.valor;
    this.crearDtoMantenimiento();
    super.addMantenimientoPorAlias(this.billetes.alias, this.billetes.getMantenimiento(2));

    if (this.controllavado) {
      this.rqMantenimiento.licitudfondos = this.licitudfondos;
    }
    super.grabar({ multiplecommit: false });
  }

  validaGrabar() {
    return super.validaFiltrosConsulta('CAMPOS REQUERIDOS');
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1, true);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);

    if (!this.estaVacio(resp.controllavado) && resp.controllavado) {
      this.controllavado = resp.controllavado;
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
  }


  public consultarDatosOperacion() {
    this.limpiarMensajes();
    if (this.estaVacio(this.mcampos.coperacion)) {
      this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
      return;
    }
    if (this.estaVacio(this.mcampos.ncuotas)) {
      this.mostrarMensajeInfo('NÚMERO DE CUOTAS A PAGAR ANTICIPADAMENTE REQUERIDO');
      return;
    }
    this.mcampos.valor = 0;
    const rqConsulta: any = new Object();
    rqConsulta.ncuotas = this.mcampos.ncuotas;
    rqConsulta.CODIGOCONSULTA = 'SALDOANTICIPADOCARTERA';
    rqConsulta.coperacion = this.mcampos.coperacion;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          this.lcuotas = resp.TABLA;
          this.mtotales = resp.TOTALES;
          this.mcampos.valor = resp.SALDO;
          this.mcampos.cxp = resp.SALDOFAVOR;
          this.tblpago['el'].nativeElement.getElementsByTagName('input')[0].focus();
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  mostrarLovCtaContable() {
    if (this.estaVacio(this.mcampos.cpersona)) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.lovCtaContable.mfiltros.movimiento = true;
    if (!this.lovCtaContable.consulto) {
      this.lovCtaContable.consultar();
    }
    this.lovCtaContable.showDialog();
  }

  fijarLovCtaContable(reg: any): void {
    this.rqMantenimiento.ccuenta = reg.registro.pk.ccuenta;
    this.mcampos.ncuenta = reg.registro.nombre;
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

  mostrarDetalleBilletes(): void {
    this.billetes.mostrarDialogo();
  }

  fijarValorBilletes(data: any) {
  }
}
