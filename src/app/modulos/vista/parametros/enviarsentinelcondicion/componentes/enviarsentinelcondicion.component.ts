import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovEnviarSentinelComponent } from '@cima/modulos/vista/lov/enviarsentinel/componentes/lov.enviarsentinel.component';
import { LovModulosComponent } from '@cima/modulos/generales/lov/modulos/componentes/lov.modulos.component';
import { LovRubroTransaccionComponent } from '@cima/modulos/monetario/lov/rubrotransaccion/componentes/lov.rubroTransaccion.component';
import { LovRubroMapeoConceptoComponent } from '@cima/modulos/monetario/lov/rubroconceptomapeo/componentes/lov.rubromapeoconcepto.component';
import { SharedModule } from '@cima/util/shared/shared.module';


@Component({
  selector: 'app-enviar-sentinelcondicion',
  templateUrl: 'enviarsentinelcondicion.html',
  standalone: true,
  imports: [SharedModule, LovEnviarSentinelComponent, LovModulosComponent, LovRubroTransaccionComponent, LovRubroMapeoConceptoComponent]
})
export class EnviarSentinelCondicionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild('moduloselect', { static: false })
  private lovModulo: LovModulosComponent;

  @ViewChild('transaccionselect', { static: false })
  private lovenviarsentinel: LovEnviarSentinelComponent;


  @ViewChild('modulofilter', { static: false })
  private lovModulofilter: LovModulosComponent;

  @ViewChild('transaccionfilter', { static: false })
  private lovenviarsentinelfilter: LovEnviarSentinelComponent;

  @ViewChild(LovRubroTransaccionComponent, { static: false })
  private lovRubroTransaccion: LovRubroTransaccionComponent;

  @ViewChild(LovRubroMapeoConceptoComponent, { static: false })
  private lovRubroMapeoConcepto: LovRubroMapeoConceptoComponent;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisEnviarSentinelCondicion', 'TVISENVIARSENTINELCONDICION', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.activo = true;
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
  public ejecutarCons(event) {
    this.consultar();
  }

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.ctransaccion', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TgenTransaccion', 'nombre', 'ntransaccion', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.ctransaccion = t.pk.ctransaccion');
    consulta.addSubquery('TgenModulo', 'nombre', 'nmodulo', 'i.pk = t.pk.cmodulo');
    consulta.addSubquery('TmonConcepto', 'nombre', 'nconcepto', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.cconcepto = t.cconcepto');
    consulta.addSubquery('TvisEnviarSentinel', 'validarrubroconcepto', 'nvalidarrubroconcepto', 'i.pk.cmodulo = t.pk.cmodulo and i.pk.ctransaccion = t.pk.ctransaccion')
    consulta.addSubqueryPorSentencia('select p.nombre from TmonSaldo p where p.pk = (select a.csaldo from TmonRubro a where a.pk.cmodulo = t.pk.cmodulo and a.pk.ctransaccion = t.pk.ctransaccion and a.pk.crubro = t.pk.crubro)', 'nsaldo');

    consulta.cantidad = 20;
    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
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
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }


  /* lov modulo */
  mostrarLovModulo(): void {
    this.lovModulo.isBpm = true;
    this.lovModulo.showDialog();
    if (!this.lovModulo.consulto) {
      this.lovModulo.consultar();
    }
  }

  fijarLovModuloSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.mdatos.nmodulo = reg.registro.nombre;
      this.registro.pk.cmodulo = reg.registro.pk;

      this.lovenviarsentinel.mfiltros.pk_ctransaccion = null;
      this.lovRubroTransaccion.mfiltros.pk_cmodulo = null;
      this.lovRubroTransaccion.mfiltros.pk_ctransaccion = null;
      this.lovRubroMapeoConcepto.mfiltros.pk_cmodulo = null;
      this.lovRubroMapeoConcepto.mfiltros.pk_ctransaccion = null;
      this.lovRubroMapeoConcepto.mfiltros.pk_crubro = null;

      this.registro.pk.ctransaccion = null;
      this.registro.mdatos.ntransaccion = null;
      this.registro.mdatos.nvalidarrubroconcepto = false;

      this.registro.pk.crubro = null;
      this.registro.mdatos.nsaldo = null;

      this.registro.cconcepto = null;
      this.registro.mdatos.nconcepto = null;

      this.mostrarLovTransacciones();
    }
  }

  /*lov Transacciones*/
  mostrarLovTransacciones(): void {
    this.lovenviarsentinel.showDialog(this.registro.pk.cmodulo);
    this.lovenviarsentinel.consultar();
  }


  fijarLovTransaccionesSelec(reg: any): void {
    console.log('verificando', reg)
    if (reg.registro !== undefined) {
      this.registro.mdatos.ntransaccion = reg.registro.nombre;
      this.registro.pk.cmodulo = reg.registro.pk.cmodulo;
      this.registro.pk.ctransaccion = reg.registro.pk.ctransaccion;
      this.registro.mdatos.nvalidarrubroconcepto = reg.registro.mdatos.nvalidarrubroconcepto;

      this.lovRubroTransaccion.mfiltros.pk_ctransaccion = null;

      this.lovRubroMapeoConcepto.mfiltros.pk_ctransaccion = null;
      this.lovRubroMapeoConcepto.mfiltros.pk_crubro = null;

      this.registro.pk.crubro = null;
      this.registro.mdatos.nsaldo = null;

      this.registro.cconcepto = null;
      this.registro.mdatos.nconcepto = null;

      this.mostrarLovRubroTransaccion();
    }
  }


  verificarModulo(): boolean {
    let info: boolean = true;
    if (!this.estaVacio(this.registro.pk.cmodulo)) {
      info = false;
    }
    return info;
  }

  verificarTran(): boolean {
    let info: boolean = true;
    if (!this.estaVacio(this.registro.pk.ctransaccion)) {
      info = false;
    }
    return info;
  }

  verificarRubro(): boolean {
    let info: boolean = true;
    if (!this.estaVacio(this.registro.pk.crubro)) {
      info = false;
    }
    return info;
  }




  /* filtros */

  mostrarLovModuloFilter(): void {
    this.lovModulofilter.isBpm = true;
    this.lovModulofilter.showDialog();
    if (!this.lovModulofilter.consulto) {
      this.lovModulofilter.consultar();
    }
  }


  fijarLovModuloSelecFilter(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.nmodulo = reg.registro.nombre;
      this.mfiltros.pk_cmodulo = reg.registro.pk;

      this.lovenviarsentinelfilter.mfiltros.pk_ctransaccion = null;

      this.mfiltros.pk_ctransaccion = null;
      this.mcampos.ntransaccion = null;
    }
  }



  /*lov Transacciones*/
  mostrarLovTransaccionfilter(): void {
    this.lovenviarsentinelfilter.showDialog(this.mfiltros.pk_cmodulo);
    this.lovenviarsentinelfilter.consultar();
  }



  fijarLovTransaccionesFilter(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.ntransaccion = reg.registro.nombre;
      this.mfiltros.pk_ctransaccion = reg.registro.pk.ctransaccion;
    }
  }

  verificarModuloFilter(): boolean {
    let info: boolean = true;
    if (!this.estaVacio(this.mfiltros.pk_cmodulo)) {
      info = false;
    }
    return info;
  }

  mostrarLovRubroTransaccion(): void {
    this.lovRubroTransaccion.showDialog(this.registro.pk.cmodulo, this.registro.pk.ctransaccion);
    setTimeout(() => {
      this.lovRubroTransaccion.consultar();
    }, 100);
  }

  /**Retorno de lov de transacciones. */
  fijarLovRubroTransaccionSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.pk.crubro = reg.registro.pk.crubro;
      this.registro.mdatos.nsaldo = reg.registro.mdatos.nsaldo;

      this.lovRubroMapeoConcepto.mfiltros.pk_crubro = null;

      this.registro.cconcepto = null;
      this.registro.mdatos.nconcepto = null;

      if (this.registro.mdatos.nvalidarrubroconcepto) {
        this.mostrarLovConcepto();
      }
    }
  }


  /**Muestra lov de personas */
  mostrarLovConcepto(): void {
    this.lovRubroMapeoConcepto.showDialog(this.registro.pk.cmodulo, this.registro.pk.ctransaccion, this.registro.pk.crubro);
    setTimeout(() => {
      this.lovRubroMapeoConcepto.consultar();
    }, 100);
  }

  /**Retorno de lov de personas. */
  fijarLovConceptoSelec(reg: any): void {
    console.log('verificar', reg)
    if (reg.registro !== undefined) {
      this.registro.cconcepto = reg.registro.pk.cconcepto;
      this.registro.mdatos.nconcepto = reg.registro.mdatos.nconcepto;
    }
  }

}
