import { SelectItem } from 'primeng/api';
import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperacionVistaComponent } from '@cima/modulos/vista/lov/operacion/componentes/lov.operacionVista.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-pago-proveedor',
  templateUrl: '_tipoPago.html',
  standalone: true,
  imports: [SharedModule, LovOperacionVistaComponent],

})
export class TipoPagoProveedorComponent extends BaseComponent implements OnInit, AfterViewInit {

  @Input()
  proveedor: any;

  @ViewChild(LovOperacionVistaComponent, { static: false })
  private lovOperacionVista: LovOperacionVistaComponent;

  public linstfinanciera: SelectItem[] = [{ label: '...', value: null }];

  public ltipocuenta: SelectItem[] = [{ label: '...', value: null }];

  public ltipolocalizacion: SelectItem[];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TtrbCuentasProveedor', 'TTRBCUENTASPROVEEDOR', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();

    this.ltipolocalizacion = [];
    this.ltipolocalizacion.push({ label: 'Local', value: false });
    this.ltipolocalizacion.push({ label: 'Externa', value: true });
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.cpersona = this.proveedor.personaDetalleComponent.registro.pk.cpersona;
    this.registro.ccompania = this.proveedor.personaDetalleComponent.registro.pk.ccompania;
    this.registro.tipocuentaccatalogo = 14;
    this.registro.esexterna = false;
    this.fijarTipoPago(this.registro.esexterna);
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 'pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenCatalogoDetalle', 'nombre', 'ntipocuenta', 'i.pk.ccatalogo = t.tipocuentaccatalogo and i.pk.cdetalle = t.tipocuentacdetalle');
    consulta.addSubquery('TcomSpiParticipantes', 'nombre', 'nbancodestino', 'i.pk = t.cbancodestino');

    consulta.cantidad = 50;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (this.estaVacio(this.proveedor.personaDetalleComponent.registro.pk.cpersona)) {
      this.mostrarMensajeError('PROVEEDOR REQUERIDO');
      return false;
    }
    super.postQueryEntityBean(resp);
  }

  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  validaGrabar() {
    return super.validaGrabar('NO HA REALIZADADO LA VALIDACIÓN DEL FORMULARIO[INFORMACION FINANCIERA]');
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  fijarTipoCuenta(event: any): void {
    this.registrarEtiqueta(this.registro, this.ltipocuenta, 'tipocuentacdetalle', 'ntipocuenta');
  }

  fijarTipoPago(esexterna): void {
    this.registro.cbancodestino = null;
    this.registro.tipocuentacdetalle = null;
    this.registro.mdatos.ntipocuenta = null;
    this.registro.cuentabanco = null;

    if (!esexterna) {
      let cbanco = this.proveedor.mcampos.banco.numero;
      for (const iter of this.linstfinanciera) {
        if (cbanco === iter.value) {
          this.registro.cbancodestino = iter.value;
          this.registro.mdatos.nbancodestino = iter.label;
          break;
        }
      }
    }
  }

  mostrarLovOperacionVista(): void {
    if (this.proveedor.mcampos.cpersona === undefined) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.lovOperacionVista.rqConsulta.permitedebitoscreditos = '1';
    this.lovOperacionVista.mfiltrosesp.cestatus = 'in (\'ACT\',\'INA\')';
    this.lovOperacionVista.mfiltros.cpersona = this.proveedor.mcampos.cpersona;

    if (!this.lovOperacionVista.consulto) {
      this.lovOperacionVista.consultar();
    }
    this.lovOperacionVista.showDialog();
  }

  fijarLovOperacionSelec(reg: any): void {
    this.registro.cuentabanco = reg.registro.coperacion;
    if (reg.registro.esahorros) {
      this.registro.tipocuentacdetalle = '1';
    } else {
      this.registro.tipocuentacdetalle = '2';
    }

    this.registrarEtiqueta(this.registro, this.ltipocuenta, 'tipocuentacdetalle', 'ntipocuenta');
  }
}