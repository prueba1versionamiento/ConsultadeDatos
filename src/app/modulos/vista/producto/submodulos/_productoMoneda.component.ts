import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta, Mantenimiento } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-producto-moneda',
  templateUrl: '_productoMoneda.html',
  standalone: true,
  imports: [SharedModule]
})
export class VisProductoMonedaComponent extends BaseComponent implements OnInit, AfterViewInit {

  public lmoneda: SelectItem[] = [{ label: '...', value: null }];
  public desabilita = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisProductoMoneda', 'PRODMONEDA', false, true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.montodepositoinicial = 0;
    this.registro.certificadoaportacion = 0;
    this.registro.gastosadministracion = 0;
    this.registro.montobloqueado = 0;
  }

  actualizar() {
    if (this.validarSuma()) {
      super.actualizar();
    }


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

  // Inicia CONSULTA *********************

  consultar() {
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenMoneda', 'nombre', 'nmoneda', 'i.pk=t.pk.cmoneda');
    consulta.cantidad = 200;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta(cproducto: any, ctipoproducto: any) {
    this.mfiltros.pk_cmodulo = 5;
    this.mfiltros.pk_cproducto = cproducto;
    this.mfiltros.pk_ctipoproducto = ctipoproducto;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
  }

  public crearDtoMantenimiento(): Mantenimiento {
    if (this.estaVacio(this.registro.pk.cproducto)) {
      this.registro.pk.cmodulo = 5;
      this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
      this.registro.pk.ctipoproducto = this.mfiltros.pk_ctipoproducto;
    }
    const mantenimiento = super.getMantenimiento(2);
    return mantenimiento;
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  public validarDepositoInicial() {
    const certificados = this.estaVacio(this.registro.certificadoaportacion) ? 0 : this.registro.certificadoaportacion;
    const gastosadm = this.estaVacio(this.registro.gastosadministracion) ? 0 : this.registro.gastosadministracion;
    const depositoinicial = this.estaVacio(this.registro.montodepositoinicial) ? 0 : this.registro.montodepositoinicial;
    if (depositoinicial === 0 || depositoinicial >= (certificados + gastosadm)) {
      return true;
    }
    return false;
  }

  public filtrarMoneda() {
    this.lregistros = [];
    const cmoneda = this.mcampos.cmoneda;
    for (const i in this.lregistrosOriginales) {
      if (this.lregistrosOriginales.hasOwnProperty(i)) {
        const reg: any = this.lregistrosOriginales[i];
        if (reg !== undefined && reg.pk.cmoneda === cmoneda) {
          this.lregistros.push(reg);
        }
      }
    }
  }


  private validarSuma(): boolean {

    this.limpiarMensajes();
    let suma = this.registro.certificadoaportacion + this.registro.gastosadministracion + this.registro.montobloqueado;
    if (suma <= this.registro.montodepositoinicial) {
      return true;
    }
    super.mostrarMensajeError('LA SUMA DE CERTIFICADO DE APORTACION MAS GASTOS DE ADMINISTRACION MAS MONTO BLOQUEADO DEBE SER IGUAL AL MONTO DEPOSITO INICIAL');
    return false;
  }
}
