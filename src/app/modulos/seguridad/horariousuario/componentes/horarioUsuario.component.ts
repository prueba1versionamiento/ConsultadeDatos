import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovUsuariosComponent } from '../../lov/usuarios/componentes/lov.usuarios.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { InputMaskModule } from 'primeng/inputmask';


@Component({
  selector: 'app-horario-usuario',
  templateUrl: 'horarioUsuario.html',
  standalone: true,
  imports: [SharedModule, InputMaskModule, LovUsuariosComponent],
})
export class HorarioUsuarioComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovusuarios: LovUsuariosComponent;

  public ldiassemana: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TsegHorarioUsuario', 'HORARIOUSUARIO', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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

  // Inicia CONSULTA *********************
  consultar() {
    this.crearDtoConsulta();
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.diasemana, t.pk.cusuario', this.mfiltros, this.mfiltrosesp);
    consulta.addSubqueryPorSentencia(' select pd.nombre from ' + this.obtenerBean('TperPersonaDetalle') + ' pd, ' + this.obtenerBean('TsegUsuarioDetalle') + ' tu where ' +
      ' pd.pk.cpersona = tu.cpersona and tu.pk.ccompania = pd.pk.ccompania ' +
      ' and tu.pk.cusuario=t.pk.cusuario', 'npersona');

    this.addConsulta(consulta);
    return consulta;
  }

  private fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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

  /**Muestra lov de usuarios */
  mostrarLovUsuarios(): void {
    this.lovusuarios.showDialog();
  }

  /**Retorno de lov de usuarios. */
  fijarLovUsuariosSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.pk.cusuario = reg.registro.mdatos.cusuario;
      this.registro.mdatos.npersona = reg.registro.mdatos.npersona;
    }
  }

  consultarCatalogos(): any {
    this.limpiarMensajes();
    this.lconsulta = [];
    this.llenarConsultaCatalogos();

    this.appService.dtoServicios.ejecutarConsultaRest(this.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.manejaRespuestaCatalogos(resp);
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  llenarConsultaCatalogos(): void {
    const mfiltrosDiaSem: any = { 'pk_ccatalogo': 5 };
    const consultaDiaSem = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.clegal', mfiltrosDiaSem, {});
    consultaDiaSem.cantidad = 50;
    this.addConsultaPorAlias('DIASSEMANA', consultaDiaSem);
  }

  /**Manejo respuesta de consulta de catalogos. */
  private manejaRespuestaCatalogos(resp: any) {
    const msgs = [];
    if (resp.cod === 'OK') {
      this.llenaListaCatalogo(this.ldiassemana, resp.DIASSEMANA, 'clegal');

    }
    this.lconsulta = [];
  }

  obtenerDiaSemana(cod) {
    for (const i in this.ldiassemana) {
      if (this.ldiassemana[i]['value'] === cod + '') {
        return this.ldiassemana[i]['label'];
      }
    }
  }

}
