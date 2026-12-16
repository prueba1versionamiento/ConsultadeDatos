import { Component, OnInit, AfterViewInit, ViewChild, Input, EventEmitter, Output, } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ConfirmationService } from 'primeng/api';
import { ConsolidacionBancoDetalleGrupoComponent } from './submodulo/consiliacionbancodetallegrupo.component';
import { MovimientoBancosGrupoComponent } from './submodulo/movimientobancosgrupo.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-movimiento-bancos',
  templateUrl: 'movimientobancos.html',
  standalone: true,
  imports: [SharedModule, ConsolidacionBancoDetalleGrupoComponent, MovimientoBancosGrupoComponent]
})
export class MovimientoBancosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild("detallegrupo", { static: false })
  private detallegrupo: ConsolidacionBancoDetalleGrupoComponent;

  @ViewChild("bancosgrupo", { static: false })
  private bancosgrupo: MovimientoBancosGrupoComponent;

  @Input() ejecutarconsulta: any;

  @Input() esconsulta: boolean = false;

  @Output() emitirPopUp = new EventEmitter<boolean>(false);

  diferencia: number = 0;

  //Variable para presentar un popUp
  mostrardialog: boolean = false;

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'TconMovimientoBancos', 'MOVIMIENTOBANCOS', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    // NO APLICA
  }

  actualizar() {
    // NO APLICA
  }

  eliminar() {
    // NO APLICA
  }

  cancelar() {
    // NO APLICA
  }

  public selectRegistro(registro: any) {
    // NO APLICA
  }

  // Inicia CONSULTA *********************
  consultar() {
    // NO APLICA
    if (!this.ejecutarconsulta) {
      this.mostrarMensajeError('DEBE EJECUTAR PRIMERO LA CONCILIACIÓN AUTOMÁTICA');
      return;
    }
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();

    const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
    consulta.setCantidad(15);
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (this.mostrardialog) {
      this.detallegrupo.postQuery(resp);
      this.bancosgrupo.postQuery(resp);
    } else {
      super.postQueryEntityBean(resp);
    }
  }



  grabar(): void {
    let mensaje = 'ESTA SEGURO QUE DESEA EJECUTAR EL CONSOLIDADO DE CUENTAS CONTABLES?';

    this.rqMantenimiento.fcompensacion = this.fechaToInteger(this.mcampos.consolidacion);
    this.rqMantenimiento.ccuentaorigen = this.mcampos.ccuentaorigen;
    this.rqMantenimiento.compensacion = this.mcampos.compensacion;

    this.confirmationService.confirm({
      message: mensaje,
      header: 'Confirmación',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      acceptIcon: 'pi pi-check',
      rejectIcon: 'pi pi-times',
      accept: () => {
        this.lmantenimiento = [];
        super.grabar({ multiplecommit: false });
      }
    });
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }


  public calcularDiferencia(debito: number, monto: number, evento: any) {
    const tipo = (debito ? 'D' : 'C')
    if (evento.checked) {
      if (tipo == 'C') {
        this.diferencia = this.diferencia - monto;
      } else {
        this.diferencia = this.diferencia + monto;
      }
    } else {
      if (tipo == 'C') {
        this.diferencia = this.diferencia + monto;
      } else {
        this.diferencia = this.diferencia - monto;
      }
    }

  }

  consultarPorGrupo(registro: any) {
    this.mostrardialog = true;
    this.crearDtoConsultaGrupo(registro);
    this.detallegrupo.consultar();
    this.bancosgrupo.consultar();
  }

  fijarFiltrosConsultaGrupo(grupo: number) {
    this.detallegrupo.mfiltros.pk_coperacionbanco = this.mfiltros.pk_coperacionbanco;
    this.detallegrupo.mfiltros.grupoconciliacion = grupo;

    this.bancosgrupo.mfiltros.coperacionbanco = this.mfiltros.pk_coperacionbanco;
    this.bancosgrupo.mfiltros.grupoconciliacion = grupo;
  }

  crearDtoConsultaGrupo(registro: any) {
    this.fijarFiltrosConsultaGrupo(registro.grupoconciliacion);
    const conciliacionbancariadetalle = this.detallegrupo.crearDtoConsulta();
    this.addConsultaPorAlias(this.detallegrupo.alias, conciliacionbancariadetalle);

    const movimientobanco = this.bancosgrupo.crearDtoConsulta();
    this.addConsultaPorAlias(this.bancosgrupo.alias, movimientobanco);
  }

}
